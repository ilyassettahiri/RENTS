<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/** A vehicle can never be booked twice for the same dates, whichever way the booking is made. */
class DoubleBookingTest extends RentsTestCase
{
    public function test_public_checkout_refuses_taken_dates(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $start = now()->addDays(20)->startOfDay();
        $end = $start->copy()->addDays(3);

        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody($start, $end))->assertOk();
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody($start->copy()->addDay(), $end->copy()->addDay()))
            ->assertStatus(409);

        $this->assertSame(1, DB::table('reservations')->where('listing_id', $listing->id)->count());
    }

    public function test_a_booking_gets_the_listing_store_and_never_an_account_id(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);

        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(40), now()->addDays(42)))->assertOk();

        $this->assertSame($store->id, (int) DB::table('reservations')->where('listing_id', $listing->id)->value('onlinestore_id'));
    }

    public function test_manual_booking_refuses_taken_dates(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $start = now()->addDays(30)->setTime(10, 0);
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', $start, $start->copy()->addDays(2));

        $this->api('POST', 'seller-reservations', [
            'listing_id' => $listing->id, 'first_name' => 'Walk', 'last_name' => 'In', 'phone' => '+212600000001',
            'reservationstart' => $start->copy()->addDay()->toDateTimeString(), 'reservationsend' => $start->copy()->addDays(4)->toDateTimeString(),
        ], $seller)->assertStatus(409)->assertJsonPath('code', 'dates_unavailable');
    }

    public function test_reopening_a_cancelled_booking_refuses_dates_taken_meanwhile(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $guest = $this->makeUser('customer');
        $start = now()->addDays(50)->setTime(10, 0);
        $cancelled = $this->makeBooking($listing, $guest, 'canceled', $start, $start->copy()->addDays(3));
        $other = $this->makeBooking($listing, $guest, 'upcoming', $start->copy()->addDay(), $start->copy()->addDays(4));

        $this->api('PATCH', "reservations/{$cancelled}/status", ['status' => 'upcoming'], $seller)
            ->assertStatus(409)->assertJsonPath('code', 'dates_unavailable');
        $this->assertSame('canceled', DB::table('reservations')->where('id', $cancelled)->value('status'));

        $this->api('PATCH', "reservations/{$other}/status", ['status' => 'canceled'], $seller)->assertOk();
        $this->api('PATCH', "reservations/{$cancelled}/status", ['status' => 'upcoming'], $seller)->assertOk();
        $this->assertSame('upcoming', DB::table('reservations')->where('id', $cancelled)->value('status'));
    }

    /** No online payment on rents.ma: a booking can never be saved as paid at checkout. */
    public function test_checkout_never_saves_a_booking_as_paid(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $url = "checkout/{$listing->category}/{$listing->url}";

        foreach (['creditcard', 'cmi'] as $method) {
            $this->api('POST', $url, $this->checkoutBody(now()->addDays(50), now()->addDays(52), ['payment_method' => $method]))
                ->assertStatus(422)->assertJsonValidationErrors('payment_method');
        }
        $this->assertSame(0, DB::table('reservations')->where('listing_id', $listing->id)->count());

        $this->api('POST', $url, $this->checkoutBody(now()->addDays(50), now()->addDays(52)))
            ->assertOk()->assertJsonPath('data.attributes.payment_status', 'unpaid');
        $booking = DB::table('reservations')->where('listing_id', $listing->id)->first();
        $this->assertSame('unpaid', $booking->payment_status);
        $this->assertEquals(0, (float) $booking->total_paid);
    }
}

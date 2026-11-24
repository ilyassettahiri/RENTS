<?php

namespace Tests\Feature\Rents;

use App\Models\Customer;
use App\Models\Listing;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;

/** Phase 1: deleting things hides them; booking history is never erased by accident. */
class DataProtectionTest extends RentsTestCase
{
    public function test_deleting_a_listing_hides_it_and_keeps_its_history(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $booking = $this->makeBooking($listing, $this->makeUser('customer'), 'completed', now()->subDays(10), now()->subDays(7));

        $this->api('DELETE', "deletelistings/{$listing->id}", [], $seller)->assertOk();

        $this->assertNull(Listing::find($listing->id), 'hidden from normal queries');
        $this->assertNotNull(DB::table('listings')->where('id', $listing->id)->value('deleted_at'), 'row kept');
        $this->assertDatabaseHas('reservations', ['id' => $booking]);
        $this->assertSame($listing->title, Reservation::find($booking)->listing->title, 'past booking still shows its listing');
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertNotFound();
    }

    public function test_a_listing_with_upcoming_bookings_cannot_be_deleted(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(5), now()->addDays(8));

        $this->api('DELETE', "deletelistings/{$listing->id}", [], $seller)
            ->assertStatus(409)->assertJsonPath('code', 'open_bookings')->assertJsonPath('count', 1);
        $this->assertNotNull(Listing::find($listing->id));
    }

    public function test_deleting_a_customer_keeps_their_bookings(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $booking = $this->makeBooking($listing, $this->makeUser('customer'), 'completed', now()->subDays(5), now()->subDays(3));
        $customerId = DB::table('reservations')->where('id', $booking)->value('customer_id');

        $this->api('DELETE', "customers/{$customerId}", [], $seller, true)->assertNoContent();

        $this->assertNull(Customer::find($customerId));
        $this->assertDatabaseHas('reservations', ['id' => $booking, 'customer_id' => $customerId]);
        $this->assertNotNull(Reservation::find($booking)->customer, 'booking still shows its customer');
    }

    public function test_a_hidden_customer_who_books_again_comes_back(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $body = ['first_name' => 'Back', 'last_name' => 'Again', 'email' => 'back-again@test.local', 'phone' => '+212600000222'];

        $this->api('POST', 'seller-customers', $body, $seller)->assertCreated();
        $customer = Customer::where('seller_id', $seller->id)->where('email', 'back-again@test.local')->firstOrFail();
        $customer->delete();

        $start = now()->addDays(60)->setTime(10, 0);
        $this->api('POST', 'seller-reservations', $body + [
            'listing_id' => $listing->id,
            'reservationstart' => $start->toDateTimeString(), 'reservationsend' => $start->copy()->addDays(2)->toDateTimeString(),
        ], $seller)->assertCreated();

        $this->assertNotNull(Customer::find($customer->id), 'same record restored');
        $this->assertSame(1, Customer::withTrashed()->where('seller_id', $seller->id)->where('email', 'back-again@test.local')->count());
    }

    public function test_stores_cannot_delete_bookings_or_reviews(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $guest = $this->makeUser('customer');
        $booking = $this->makeBooking($listing, $guest, 'completed', now()->subDays(5), now()->subDays(3));
        $review = DB::table('reviews')->insertGetId([
            'rating' => 2, 'description' => 'Test review', 'user_id' => $guest->id, 'reservation_id' => $booking,
            'seller_id' => $seller->id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->api('DELETE', "reservations/{$booking}", [], $seller, true)->assertForbidden();
        $this->api('DELETE', "reviews/{$review}", [], $seller, true)->assertForbidden();
        $this->assertDatabaseHas('reservations', ['id' => $booking]);
        $this->assertDatabaseHas('reviews', ['id' => $review]);
    }

    public function test_an_account_with_bookings_cannot_be_deleted(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $this->makeBooking($this->makeListing($this->makeStore($seller)), $this->makeUser('customer'), 'completed', now()->subDays(5), now()->subDays(3));

        $this->api('DELETE', "users/{$seller->id}", [], $admin, true)->assertStatus(409);
        $this->assertDatabaseHas('users', ['id' => $seller->id]);

        $lonely = $this->makeUser('customer');
        $this->api('DELETE', "users/{$lonely->id}", [], $admin, true)->assertNoContent();
        $this->assertDatabaseMissing('users', ['id' => $lonely->id]);
    }
}

<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use Illuminate\Support\Facades\DB;

/**
 * Weekly and monthly prices: optional lower prices per day from 7 and from 30 days. The booking
 * total uses them; without them, the normal price whatever the length (as before).
 */
class ListingLongStayPriceTest extends RentsTestCase
{
    private function listing(array $attributes = []): Listing
    {
        return $this->makeListing($this->makeStore($this->makeUser('seller')), array_merge(
            ['price' => 250, 'weekly_price' => 220, 'monthly_price' => 200, 'per' => 'Day'], $attributes));
    }

    public function test_the_rate_depends_on_the_length(): void
    {
        $l = $this->listing();

        $this->assertSame(750.0, $l->rentalTotal(3));      // 3 x 250
        $this->assertSame(1500.0, $l->rentalTotal(6));     // still the normal price
        $this->assertSame(1540.0, $l->rentalTotal(7));     // 7 x 220
        $this->assertSame(6380.0, $l->rentalTotal(29));    // 29 x 220
        $this->assertSame(6000.0, $l->rentalTotal(30));    // 30 x 200
    }

    public function test_without_long_stay_prices_nothing_changes(): void
    {
        $l = $this->listing(['weekly_price' => null, 'monthly_price' => null]);
        $this->assertSame(3500.0, $l->rentalTotal(14));

        $monthlyOnly = $this->listing(['weekly_price' => null]);
        $this->assertSame(2500.0, $monthlyOnly->rentalTotal(10), 'no weekly price: normal price until 30 days');
        $this->assertSame(6000.0, $monthlyOnly->rentalTotal(30));
    }

    public function test_ignored_for_other_units_and_when_higher_than_the_normal_price(): void
    {
        $this->assertSame(250.0, $this->listing(['per' => 'Tour'])->rentalTotal(10), 'per tour: counted once');
        $this->assertSame(['weekly' => null, 'monthly' => null], $this->listing(['per' => 'Week'])->longStayPrices());
        $this->assertSame(2500.0, $this->listing(['weekly_price' => 300, 'monthly_price' => null])->rentalTotal(10));
        $this->assertSame(220.0 * 8, $this->listing(['per' => 'Night'])->rentalTotal(8));
    }

    public function test_public_booking_is_saved_with_the_weekly_rate(): void
    {
        $l = $this->listing();
        $start = now()->addDays(20)->startOfDay();

        $this->api('POST', "checkout/{$l->category}/{$l->url}", $this->checkoutBody($start, $start->copy()->addDays(10)))->assertOk();

        $this->assertEquals(2200, DB::table('reservations')->where('listing_id', $l->id)->value('total'));
    }

    public function test_the_listing_page_gets_the_prices(): void
    {
        $l = $this->listing(['weekly_price' => 220, 'monthly_price' => null]);

        $a = $this->api('GET', "listings/{$l->category}/{$l->url}")->assertOk()->json('data.attributes');
        $this->assertEquals(220, $a['weekly_price']);
        $this->assertNull($a['monthly_price']);
    }

    public function test_manual_booking_defaults_to_the_monthly_rate(): void
    {
        $seller = $this->makeUser('seller');
        $l = $this->makeListing($this->makeStore($seller), ['price' => 250, 'weekly_price' => 220, 'monthly_price' => 200]);
        $start = now()->addDays(60)->setTime(10, 0);

        $this->api('POST', 'seller-reservations', [
            'listing_id' => $l->id, 'first_name' => 'Walk', 'last_name' => 'In', 'phone' => '+212600000001',
            'reservationstart' => $start->toDateTimeString(), 'reservationsend' => $start->copy()->addDays(30)->toDateTimeString(),
        ], $seller)->assertSuccessful();

        $this->assertEquals(6000, DB::table('reservations')->where('listing_id', $l->id)->value('total'));
    }

    public function test_the_seller_saves_and_clears_them_from_the_edit_form(): void
    {
        $seller = $this->makeUser('seller');
        $l = $this->makeListing($this->makeStore($seller), ['listable_type' => 'App\\Models\\Moto']);
        DB::table('listingsimgs')->insert(['listing_id' => $l->id, 'picture' => 'motorcycles/a.webp', 'picturesmall' => 'motorcycles/asmall.webp',
            'picturesxlarge' => 'motorcycles/axl.webp', 'created_at' => now(), 'updated_at' => now()]);
        $body = fn (array $extra) => ['type' => 'listings', 'attributes' => array_merge([
            'category' => 'motorcycles', 'title' => $l->title, 'description' => 'A scooter.', 'city' => 'tamraght',
            'price' => 150, 'per' => 'Day', 'currency' => 'MAD', 'motos' => ['brand' => 'Test'],
            'oldimagePathslarge' => ['motorcycles/a.webp'],
        ], $extra)];

        $this->api('PATCH', "listings/{$l->id}", $body(['weekly_price' => '120', 'monthly_price' => '90,5']), $seller)->assertSuccessful();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertEquals(120, $row->weekly_price);
        $this->assertEquals(90.5, $row->monthly_price);

        // higher than the normal price, or emptied: cleared
        $this->api('PATCH', "listings/{$l->id}", $body(['weekly_price' => '200', 'monthly_price' => '']), $seller)->assertSuccessful();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertNull($row->weekly_price);
        $this->assertNull($row->monthly_price);

        // an older portal version that doesn't send them: kept as they are
        DB::table('listings')->where('id', $l->id)->update(['weekly_price' => 110]);
        $this->api('PATCH', "listings/{$l->id}", $body([]), $seller)->assertSuccessful();
        $this->assertEquals(110, DB::table('listings')->where('id', $l->id)->value('weekly_price'));
    }

    public function test_bulk_percent_change_moves_them_too(): void
    {
        $seller = $this->makeUser('seller');
        $l = $this->makeListing($this->makeStore($seller), ['price' => 200, 'weekly_price' => 180, 'monthly_price' => 150]);

        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'percent', 'value' => 10], $seller)->assertOk();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertEquals([220, 198, 165], [(float) $row->price, (float) $row->weekly_price, (float) $row->monthly_price]);

        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'set', 'value' => 170], $seller)->assertOk();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertNull($row->weekly_price, 'above the new price: cleared');
        $this->assertEquals(165, (float) $row->monthly_price);
    }

    public function test_prices_per_week_or_month_count_started_weeks_and_months(): void
    {
        $week = $this->listing(['per' => 'Week', 'price' => 3000, 'weekly_price' => null, 'monthly_price' => null]);
        $this->assertSame(3000.0, $week->rentalTotal(7));
        $this->assertSame(6000.0, $week->rentalTotal(8));
        $this->assertSame(3000.0, $week->rentalTotal(2), 'one started week');

        $month = $this->listing(['per' => 'Month', 'price' => 2500, 'weekly_price' => null, 'monthly_price' => null]);
        $this->assertSame(2500.0, $month->rentalTotal(30));
        $this->assertSame(5000.0, $month->rentalTotal(45));
    }

    public function test_city_search_cards_get_the_prices(): void
    {
        $l = $this->listing(['weekly_price' => null, 'monthly_price' => 180]);

        $rows = collect($this->api('GET', "search/{$l->city}?page=1")->assertOk()->json('data'));
        $card = $rows->first(fn ($r) => (string) ($r['id'] ?? '') === (string) $l->id || ($r['attributes']['url'] ?? null) === $l->url);

        $this->assertNotNull($card, 'the listing is in its city search');
        $this->assertEquals(180, $card['attributes']['monthly_price']);
        $this->assertNull($card['attributes']['weekly_price']);
    }

    public function test_bulk_long_stay_sets_weekly_and_monthly_from_discounts(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $day = $this->makeListing($store, ['price' => 200, 'per' => 'Day']);
        $hour = $this->makeListing($store, ['price' => 300, 'per' => 'Hour']);
        $other = $this->makeListing($this->makeStore($this->makeUser('seller')), ['price' => 200, 'per' => 'Day']);

        $res = $this->api('POST', 'seller-listings/prices', [
            'ids' => [$day->id, $hour->id, $other->id], 'mode' => 'long_stay', 'weekly_discount' => 15, 'monthly_discount' => 30,
        ], $seller)->assertOk();
        $this->assertSame(['changed' => 1, 'skipped' => 1, 'ignored' => 1], $res->json('meta'));

        $row = DB::table('listings')->where('id', $day->id)->first();
        $this->assertEquals([200, 170, 140], [(float) $row->price, (float) $row->weekly_price, (float) $row->monthly_price]);
        $this->assertNull(DB::table('listings')->where('id', $hour->id)->value('weekly_price'), 'per hour: no long-stay prices');
        $this->assertNull(DB::table('listings')->where('id', $other->id)->value('weekly_price'), "another seller's listing");
    }

    public function test_bulk_long_stay_leaves_out_unchanged_and_zero_removes(): void
    {
        $seller = $this->makeUser('seller');
        $l = $this->makeListing($this->makeStore($seller), ['price' => 100, 'per' => 'Day', 'weekly_price' => 90, 'monthly_price' => 80]);

        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'long_stay', 'monthly_discount' => 0], $seller)->assertOk();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertEquals(90, (float) $row->weekly_price, 'not sent: unchanged');
        $this->assertNull($row->monthly_price, '0: removed');

        // a monthly discount smaller than the weekly one would make a month dearer: capped
        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'long_stay', 'weekly_discount' => 20, 'monthly_discount' => 10], $seller)->assertOk();
        $row = DB::table('listings')->where('id', $l->id)->first();
        $this->assertEquals([80, 80], [(float) $row->weekly_price, (float) $row->monthly_price]);

        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'long_stay'], $seller)->assertStatus(422);
        $this->api('POST', 'seller-listings/prices', ['ids' => [$l->id], 'mode' => 'long_stay', 'weekly_discount' => 95], $seller)->assertStatus(422);
    }
}

<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/** The public listing page (GET listings/{category}/{url}): "listings in other cities". */
class ListingPageTest extends RentsTestCase
{
    public function test_city_lists_show_the_8_newest_listings_of_the_category_per_city(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $page = $this->makeListing($store, ['city' => 'tamraght', 'created_at' => now()->subYear()]);

        $agadir = [];
        foreach (range(1, 10) as $i) { // 10 in Agadir: only the 8 newest are shown
            $agadir[$i] = $this->makeListing($store, ['city' => 'agadir', 'created_at' => now()->subDays(20 - $i)]);
        }
        $essaouira = $this->makeListing($store, ['city' => 'essaouira']);
        $this->makeListing($store, ['city' => 'agadir', 'status' => 'inactive', 'created_at' => now()]);      // paused
        $this->makeListing($store, ['city' => 'agadir', 'category' => 'cars', 'created_at' => now()]);        // other category
        $hidden = $this->makeStore($this->makeUser('seller'), ['admin_status' => 'pending_review', 'approved_at' => null]);
        $this->makeListing($hidden, ['city' => 'agadir', 'created_at' => now()]);                              // store not approved

        $attributes = $this->api('GET', "listings/{$page->category}/{$page->url}")->assertOk()->json('data.attributes');

        $agadirUrls = collect($attributes['recentlistingsagadir'])->pluck('attributes.url')->all();
        $expected = collect(range(10, 3))->map(fn ($i) => $agadir[$i]->url)->all(); // newest first
        $this->assertSame($expected, $agadirUrls);

        $this->assertSame([$essaouira->url], collect($attributes['recentlistingsessaouira'])->pluck('attributes.url')->all());
        foreach (['recentlistingsmarrakech', 'recentlistingscasablanca', 'recentlistingstanger', 'recentlistingsrabat',
                  'recentlistingstaghazout', 'recentlistingsouarzazate', 'recentlistingsimsouane'] as $key) {
            $this->assertSame([], $attributes[$key], "$key is empty");
        }
        $this->assertArrayHasKey('recentlistingstamraght', $attributes);
    }

    public function test_city_lists_show_ratings_from_published_reviews(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $page = $this->makeListing($store, ['city' => 'tamraght']);
        $rated = $this->makeListing($store, ['city' => 'agadir']);
        foreach ([[5, 'published'], [4, 'published'], [1, 'hidden']] as [$rating, $status]) {
            $guest = $this->makeUser('customer');
            DB::table('reviews')->insert([
                'rating' => $rating, 'description' => 'Test', 'status' => $status, 'user_id' => $guest->id,
                'reservation_id' => $this->makeBooking($rated, $guest, 'completed', now()->subDays(9), now()->subDays(7)),
                'seller_id' => $rated->user_id, 'listing_id' => $rated->id, 'created_at' => now(), 'updated_at' => now(),
            ]);
        }

        $card = $this->api('GET', "listings/{$page->category}/{$page->url}")->assertOk()->json('data.attributes.recentlistingsagadir.0.attributes');

        $this->assertSame(2, $card['totalReviews']);
        $this->assertEquals(4.5, $card['averageRating']);
    }

    public function test_city_lists_use_the_same_number_of_queries_whatever_the_cities(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $page = $this->makeListing($store, ['city' => 'tamraght']);
        $count = function () use ($page) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->api('GET', "listings/{$page->category}/{$page->url}")->assertOk();
            $n = count(DB::getQueryLog());
            DB::disableQueryLog();
            return $n;
        };

        $this->makeListing($store, ['city' => 'agadir']);
        $oneCity = $count();
        foreach (['marrakech', 'rabat', 'essaouira', 'taghazout', 'imsouane'] as $city) {
            $this->makeListing($store, ['city' => $city]);
        }
        $sixCities = $count();

        $this->assertSame($oneCity, $sixCities, "queries: $oneCity with 1 city, $sixCities with 6");
    }
}

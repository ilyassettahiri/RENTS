<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/** The public store page (GET stores/{url}): fast, and only what the page needs. */
class StorePageTest extends RentsTestCase
{
    private function addReview($listing, int $rating, string $status): void
    {
        $guest = $this->makeUser('customer');
        $booking = $this->makeBooking($listing, $guest, 'completed', now()->subDays(10), now()->subDays(8));
        DB::table('reviews')->insert([
            'rating' => $rating, 'description' => 'Test review', 'status' => $status, 'user_id' => $guest->id,
            'reservation_id' => $booking, 'seller_id' => $listing->user_id, 'listing_id' => $listing->id,
            'onlinestore_id' => $listing->onlinestore_id, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    public function test_listing_ratings_count_only_published_reviews(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $rated = $this->makeListing($store);
        $unrated = $this->makeListing($store);
        $this->addReview($rated, 5, 'published');
        $this->addReview($rated, 3, 'published');
        $this->addReview($rated, 1, 'hidden'); // hidden by the store: not counted

        $listings = collect($this->api('GET', "stores/{$store->url}")->assertOk()->json('data.attributes.listings'))
            ->keyBy('attributes.url');

        $this->assertSame(2, $listings[$rated->url]['attributes']['totalReviews']);
        $this->assertEquals(4.0, $listings[$rated->url]['attributes']['averageRating']);
        $this->assertSame(0, $listings[$unrated->url]['attributes']['totalReviews']);
        $this->assertEquals(0, $listings[$unrated->url]['attributes']['averageRating']);
    }

    public function test_photos_keep_only_what_the_cards_use(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        DB::table('listingsimgs')->insert([
            ['listing_id' => $listing->id, 'picture' => 'a.webp', 'picturesmall' => 'a-small.webp', 'alttext' => 'A long description', 'created_at' => now(), 'updated_at' => now()],
            ['listing_id' => $listing->id, 'picture' => 'b.webp', 'picturesmall' => 'b-small.webp', 'alttext' => 'Another long description', 'created_at' => now(), 'updated_at' => now()],
        ]);

        $images = $this->api('GET', "stores/{$store->url}")->assertOk()->json('data.attributes.listings.0.attributes.images');

        $this->assertSame([['picturesmall' => 'a-small.webp'], ['picturesmall' => 'b-small.webp']], $images);
    }

    public function test_the_page_does_not_reveal_the_stores_bookings(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(3), now()->addDays(5));

        $this->api('GET', "stores/{$store->url}")->assertOk()->assertJsonPath('data.attributes.reservations', []);
    }

    public function test_the_number_of_queries_does_not_grow_with_listings(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $count = function () use ($store) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->api('GET', "stores/{$store->url}")->assertOk();
            $n = count(DB::getQueryLog());
            DB::disableQueryLog();
            return $n;
        };

        $this->makeListing($store);
        $withOne = $count();
        foreach (range(1, 8) as $i) {
            $this->makeListing($store);
        }
        $withNine = $count();

        $this->assertSame($withOne, $withNine, "queries: $withOne with 1 listing, $withNine with 9");
    }
}

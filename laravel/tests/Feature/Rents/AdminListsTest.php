<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/** Admin dashboard lists (admin.rents.ma): bookings, customers and reviews of the whole marketplace. */
class AdminListsTest extends RentsTestCase
{
    public function test_only_super_admins_read_the_lists(): void
    {
        $seller = $this->makeUser('seller');
        foreach (['admin/bookings', 'admin/customers', 'admin/reviews'] as $uri) {
            $this->api('GET', $uri)->assertUnauthorized();
            $this->api('GET', $uri, [], $seller)->assertForbidden();
        }
        $this->api('PATCH', 'admin/reviews/1/status', ['status' => 'hidden'], $seller)->assertForbidden();
    }

    public function test_bookings_of_every_company_with_filters(): void
    {
        $admin = $this->makeUser('super-admin');
        $storeA = $this->makeStore($this->makeUser('seller'), ['name' => 'Admin Test A']);
        $storeB = $this->makeStore($this->makeUser('seller'), ['name' => 'Admin Test B']);
        $guest = $this->makeUser('customer', ['name' => 'Zineb Testguest']);
        $a = $this->makeBooking($this->makeListing($storeA), $guest, 'upcoming', now()->addDays(10), now()->addDays(12), ['name' => 'Zineb Testguest']);
        $b = $this->makeBooking($this->makeListing($storeB), $guest, 'completed', now()->subDays(20), now()->subDays(18), ['name' => 'Zineb Testguest']);

        $byStore = $this->api('GET', "admin/bookings?store={$storeA->id}", [], $admin)->assertOk()->json();
        $this->assertSame([(string) $a], collect($byStore['data'])->pluck('id')->all());
        $this->assertSame('Admin Test A', $byStore['data'][0]['store']['name']);

        $completed = collect($this->api('GET', 'admin/bookings?status=completed&q=Testguest', [], $admin)->json('data'))->pluck('id');
        $this->assertSame([(string) $b], $completed->all());

        $future = collect($this->api('GET', 'admin/bookings?q=Testguest&from=' . now()->toDateString(), [], $admin)->json('data'))->pluck('id');
        $this->assertSame([(string) $a], $future->all());

        $this->api('GET', 'admin/bookings?status=nonsense', [], $admin)->assertStatus(422);
    }

    public function test_older_bookings_without_a_store_id_belong_to_the_listing_store(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'), ['name' => 'Admin Test Old']);
        $old = $this->makeBooking($this->makeListing($store), $this->makeUser('customer'), 'completed', now()->subDays(30), now()->subDays(28), ['onlinestore_id' => null]);

        $rows = $this->api('GET', "admin/bookings?store={$store->id}", [], $admin)->assertOk()->json('data');

        $this->assertSame([(string) $old], collect($rows)->pluck('id')->all());
        $this->assertSame('Admin Test Old', $rows[0]['store']['name']);
    }

    public function test_customers_with_their_bookings(): void
    {
        $admin = $this->makeUser('super-admin');
        $guest = $this->makeUser('customer', ['name' => 'Customer Listtest']);
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $this->makeBooking($listing, $guest, 'completed', now()->subDays(9), now()->subDays(7), ['total' => 250]);
        $this->makeBooking($listing, $guest, 'canceled', now()->addDays(9), now()->addDays(11), ['total' => 400]);

        $row = collect($this->api('GET', 'admin/customers?q=Listtest', [], $admin)->assertOk()->json('data'))->firstWhere('id', (string) $guest->id);

        $this->assertSame(2, $row['bookings']);
        $this->assertEquals(250, $row['spent_completed'], 'only completed bookings count as spent');
    }

    public function test_bookings_of_one_customer_account_only(): void
    {
        $admin = $this->makeUser('super-admin');
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $guest = $this->makeUser('customer', ['email' => 'same-name-a@test.local']);
        $other = $this->makeUser('customer', ['email' => 'same-name-ab@test.local']);
        $mine = $this->makeBooking($listing, $guest, 'upcoming', now()->addDays(4), now()->addDays(6), ['email' => 'same-name-a@test.local']);
        $this->makeBooking($listing, $other, 'upcoming', now()->addDays(8), now()->addDays(9), ['email' => 'same-name-ab@test.local']);

        $ids = collect($this->api('GET', "admin/bookings?customer={$guest->id}", [], $admin)->assertOk()->json('data'))->pluck('id');

        $this->assertSame([(string) $mine], $ids->all(), 'not the bookings of a similar email');
        $this->api('GET', 'admin/bookings?customer=abc', [], $admin)->assertStatus(422);
    }

    public function test_reviews_can_be_hidden_and_shown_again(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $guest = $this->makeUser('customer');
        $review = DB::table('reviews')->insertGetId([
            'rating' => 1, 'description' => 'Abusive test review', 'status' => 'published', 'user_id' => $guest->id,
            'reservation_id' => $this->makeBooking($listing, $guest, 'completed', now()->subDays(5), now()->subDays(3)),
            'seller_id' => $listing->user_id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now(),
        ]);

        $listed = collect($this->api('GET', "admin/reviews?store={$store->id}", [], $admin)->assertOk()->json('data'));
        $this->assertSame('Abusive test review', $listed->firstWhere('id', (string) $review)['text']);

        $this->api('PATCH', "admin/reviews/{$review}/status", ['status' => 'hidden'], $admin)->assertOk();
        $this->assertSame('hidden', DB::table('reviews')->where('id', $review)->value('status'));
        $this->api('GET', "stores/{$store->url}")->assertJsonPath('data.attributes.listings.0.attributes.totalReviews', 0);

        $this->api('PATCH', "admin/reviews/{$review}/status", ['status' => 'published'], $admin)->assertOk();
        $this->assertSame('published', DB::table('reviews')->where('id', $review)->value('status'));

        $this->api('PATCH', "admin/reviews/{$review}/status", ['status' => 'deleted'], $admin)->assertStatus(422);
        $this->api('PATCH', 'admin/reviews/999999999/status', ['status' => 'hidden'], $admin)->assertNotFound();
    }

    public function test_lists_are_paginated_with_a_fixed_number_of_queries(): void
    {
        $admin = $this->makeUser('super-admin');
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $count = function () use ($admin) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->api('GET', 'admin/bookings', [], $admin)->assertOk();
            $n = count(DB::getQueryLog());
            DB::disableQueryLog();
            return $n;
        };

        $count();
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(3), now()->addDays(4));
        $first = $count();
        foreach (range(1, 30) as $i) {
            $this->makeBooking($listing, $this->makeUser('customer'), 'completed', now()->subDays(40 + $i), now()->subDays(39 + $i));
        }
        $this->assertSame($first, $count());

        $meta = $this->api('GET', 'admin/bookings', [], $admin)->json('meta');
        $this->assertSame(25, $meta['per_page']);
        $this->assertGreaterThanOrEqual(31, $meta['total']);
        $this->assertCount(25, $this->api('GET', 'admin/bookings', [], $admin)->json('data'));
    }

    public function test_sellers_with_their_store_listings_and_bookings(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->api('GET', 'admin/sellers', [], $this->makeUser('seller'))->assertForbidden();

        $seller = $this->makeUser('seller', ['name' => 'Seller Listtest One']);
        $store = $this->makeStore($seller, ['name' => 'Listtest Rentals']);
        $active = $this->makeListing($store);
        $this->makeListing($store, ['status' => 'inactive']);
        $this->makeBooking($active, $this->makeUser('customer'), 'upcoming', now()->addDays(3), now()->addDays(5));
        $noStore = $this->makeUser('seller', ['name' => 'Seller Listtest Two']);
        $customer = $this->makeUser('customer', ['name' => 'Seller Listtest Customer']);

        $res = $this->api('GET', 'admin/sellers?q=Listtest', [], $admin)->assertOk()->json();
        $rows = collect($res['data'])->keyBy('id');

        $this->assertSame('Listtest Rentals', $rows[(string) $seller->id]['store']['name']);
        $this->assertSame(['total' => 2, 'active' => 1], $rows[(string) $seller->id]['listings']);
        $this->assertSame(1, $rows[(string) $seller->id]['bookings_received']);
        $this->assertNull($rows[(string) $noStore->id]['store']);
        $this->assertFalse($rows->has((string) $customer->id), 'customers are not sellers');

        $without = collect($this->api('GET', 'admin/sellers?store=without&q=Listtest', [], $admin)->json('data'))->pluck('id');
        $this->assertSame([(string) $noStore->id], $without->all());
        $this->assertGreaterThanOrEqual(1, $res['meta']['without_store']);

        $customers = collect($this->api('GET', 'admin/customers?q=Listtest', [], $admin)->json('data'))->pluck('id');
        $this->assertTrue($customers->contains((string) $customer->id));
        $this->assertFalse($customers->contains((string) $seller->id), 'sellers are not in customers');
    }
}

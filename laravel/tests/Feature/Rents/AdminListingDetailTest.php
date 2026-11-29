<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use Illuminate\Support\Facades\DB;

/** GET admin/listings/{id}: one listing in full for moderation, even suspended or deleted. */
class AdminListingDetailTest extends RentsTestCase
{
    public function test_only_super_admins(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $this->api('GET', "admin/listings/{$listing->id}")->assertUnauthorized();
        $this->api('GET', "admin/listings/{$listing->id}", [], $this->makeUser('seller'))->assertForbidden();
        $this->api('GET', 'admin/listings/999999999', [], $this->makeUser('super-admin'))->assertNotFound();
    }

    public function test_full_content_with_photos_company_bookings_and_reviews(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller', ['name' => 'Detail Owner']);
        $store = $this->makeStore($seller, ['name' => 'Detail Store']);
        $listing = $this->makeListing($store, ['title' => 'Detail Scooter', 'description' => 'Full description text', 'questiona' => 'Helmet?', 'answera' => 'Yes, two', 'policiea' => 'No smoking']);
        DB::table('listingsimgs')->insert(['listing_id' => $listing->id, 'picture' => 'motorcycles/detail-1.webp', 'picturesmall' => 'motorcycles/detail-1small.webp', 'created_at' => now(), 'updated_at' => now()]);
        $guest = $this->makeUser('customer');
        $booking = $this->makeBooking($listing, $guest, 'completed', now()->subDays(5), now()->subDays(3));
        $this->makeBooking($listing, $guest, 'canceled', now()->addDays(5), now()->addDays(6));
        DB::table('reviews')->insert(['rating' => 2, 'description' => 'Detail review', 'status' => 'hidden', 'user_id' => $guest->id, 'reservation_id' => $booking,
            'seller_id' => $seller->id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now()]);

        $d = $this->api('GET', "admin/listings/{$listing->id}", [], $admin)->assertOk()->json('data');

        $this->assertSame('Detail Scooter', $d['title']);
        $this->assertSame('Full description text', $d['description']);
        $this->assertSame('motorcycles/detail-1.webp', $d['photos'][0]['picture']);
        $this->assertSame([['q' => 'Helmet?', 'a' => 'Yes, two']], $d['questions']);
        $this->assertSame(['No smoking'], $d['policies']);
        $this->assertSame('Detail Store', $d['store']['name']);
        $this->assertSame('Detail Owner', $d['owner']['name']);
        $this->assertSame(2, $d['bookings']['total']);
        $this->assertSame('hidden', $d['reviews'][0]['status'], 'hidden reviews are listed too');
        $this->assertTrue($d['online']);
    }

    public function test_suspended_and_deleted_listings_can_still_be_seen(): void
    {
        $admin = $this->makeUser('super-admin');
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')), ['admin_status' => Listing::ADMIN_SUSPENDED]);
        $d = $this->api('GET', "admin/listings/{$listing->id}", [], $admin)->assertOk()->json('data');
        $this->assertTrue($d['suspended']);
        $this->assertFalse($d['online']);

        Listing::withoutGlobalScopes()->find($listing->id)->delete();
        $d = $this->api('GET', "admin/listings/{$listing->id}", [], $admin)->assertOk()->json('data');
        $this->assertNotNull($d['deleted_at']);
        $this->assertFalse($d['online']);
    }

    public function test_the_listing_activity_can_be_filtered_to_this_listing(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $a = $this->makeListing($store);
        $b = $this->makeListing($store);
        foreach ([$a, $b] as $l) {
            $m = Listing::withoutGlobalScopes()->find($l->id);
            $m->price = 222;
            $m->save();
        }
        $rows = collect($this->api('GET', "admin/activity?store={$store->id}&type=listing&subject={$a->id}", [], $admin)->assertOk()->json('data'));
        $this->assertNotEmpty($rows);
        $this->assertTrue($rows->every(fn ($r) => $r['subject']['id'] === (string) $a->id));
    }
}

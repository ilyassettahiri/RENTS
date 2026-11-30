<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/**
 * Another company (or a traveller) can't edit or delete a company's records through the store
 * app's API: listings, store, bookings, discounts, collections, customers, reviews, account.
 * Security sweep of 2026-11-30; kept so a later change can't quietly reopen one.
 */
class CrossAccountAccessTest extends RentsTestCase
{
    public function test_records_of_a_company_cannot_be_edited_or_deleted_by_someone_else(): void
    {
        $owner = $this->makeUser('seller');
        $store = $this->makeStore($owner);
        $listing = $this->makeListing($store);
        $guest = $this->makeUser('customer');
        $booking = $this->makeBooking($listing, $guest, 'upcoming', now()->addDays(3), now()->addDays(5));
        $now = ['created_at' => now(), 'updated_at' => now()];

        $records = [
            'listings' => ['listings', $listing->id],
            'onlinestores' => ['onlinestores', $store->id],
            'reservations' => ['reservations', $booking],
            'discounts' => ['discounts', DB::table('discounts')->insertGetId(['user_id' => $owner->id, 'seller_id' => $owner->id, 'code' => 'OWNER10', 'discountvalue' => 10] + $now)],
            'collections' => ['collections', DB::table('collections')->insertGetId(['name' => 'Owner collection', 'user_id' => $owner->id, 'seller_id' => $owner->id] + $now)],
            'customers' => ['customers', DB::table('customers')->where('seller_id', $owner->id)->value('id')
                ?: DB::table('customers')->insertGetId(['name' => 'Guest', 'email' => 'guest-x@test.local', 'user_id' => $guest->id, 'seller_id' => $owner->id] + $now)],
            'reviews' => ['reviews', DB::table('reviews')->insertGetId(['name' => 'Guest', 'description' => 'Great', 'rating' => 5, 'user_id' => $guest->id, 'reservation_id' => $booking, 'seller_id' => $owner->id, 'listing_id' => $listing->id, 'onlinestore_id' => $store->id] + $now)],
            'users' => ['users', $owner->id],
        ];

        foreach ([$this->makeUser('seller'), $guest] as $intruder) {
            foreach ($records as $type => [$table, $id]) {
                $before = (array) DB::table($table)->where('id', $id)->first();

                $edit = $this->api('PATCH', "{$type}/{$id}", ['data' => ['type' => $type, 'id' => (string) $id, 'attributes' => [
                    'name' => 'Hacked', 'title' => 'Hacked', 'description' => 'Hacked', 'status' => 'canceled', 'code' => 'HACK',
                ]]], $intruder, true);
                $this->assertGreaterThanOrEqual(400, $edit->status(), "PATCH {$type} by someone else answered {$edit->status()}");
                $after = (array) DB::table($table)->where('id', $id)->first();
                unset($before['updated_at'], $after['updated_at']);
                $this->assertEquals($before, $after, "PATCH {$type} by someone else changed the record");

                $delete = $this->api('DELETE', "{$type}/{$id}", [], $intruder, true);
                $this->assertGreaterThanOrEqual(400, $delete->status(), "DELETE {$type} by someone else answered {$delete->status()}");
                $row = DB::table($table)->where('id', $id)->first();
                $this->assertNotNull($row, "DELETE {$type} by someone else removed the record");
                $this->assertTrue(empty($row->deleted_at), "DELETE {$type} by someone else soft-deleted the record");
            }
        }
    }
}

<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/**
 * Only rents.ma hides, edits or deletes reviews. The reviewed company used to be able to hide
 * (or, through the generic JSON:API route, rewrite or delete) reviews about itself.
 */
class ReviewModerationTest extends RentsTestCase
{
    private function review($seller, $listing, $guest): int
    {
        return DB::table('reviews')->insertGetId([
            'rating' => 1, 'description' => 'Bad experience (moderation test)', 'status' => 'published', 'user_id' => $guest->id,
            'reservation_id' => $this->makeBooking($listing, $guest, 'completed', now()->subDays(5), now()->subDays(3)),
            'seller_id' => $seller->id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    public function test_a_company_cannot_hide_edit_or_delete_reviews_about_itself(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $id = $this->review($seller, $listing, $this->makeUser('customer'));

        $this->api('PATCH', "reviews/{$id}/status", ['status' => 'hidden'], $seller)->assertForbidden();
        $this->api('PATCH', "reviews/{$id}", ['data' => ['type' => 'reviews', 'id' => (string) $id, 'attributes' => ['description' => 'Great!', 'rating' => '5', 'status' => 'hidden']]], $seller, true)->assertForbidden();
        $this->api('DELETE', "reviews/{$id}", [], $seller, true)->assertForbidden();
        $this->api('POST', 'reviews', ['data' => ['type' => 'reviews', 'attributes' => ['description' => 'Fake', 'rating' => '5']]], $seller, true)->assertForbidden();

        $row = DB::table('reviews')->where('id', $id)->first();
        $this->assertSame('published', $row->status);
        $this->assertSame('Bad experience (moderation test)', $row->description);
        $this->assertEquals(1, $row->rating);
    }

    public function test_rents_ma_can_still_hide_a_review(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $id = $this->review($seller, $this->makeListing($this->makeStore($seller)), $this->makeUser('customer'));

        $this->api('PATCH', "admin/reviews/{$id}/status", ['status' => 'hidden'], $admin)->assertOk();
        $this->assertSame('hidden', DB::table('reviews')->where('id', $id)->value('status'));
        $this->api('PATCH', "reviews/{$id}/status", ['status' => 'published'], $admin)->assertOk();
        $this->assertSame('published', DB::table('reviews')->where('id', $id)->value('status'));
    }

    /** The company replies under its store name, never the account holder's personal name. */
    public function test_company_replies_show_the_store_name(): void
    {
        $seller = $this->makeUser('seller', ['name' => 'Private Person Name']);
        $store = $this->makeStore($seller, ['name' => 'Atlas Scooters Co']);
        $listing = $this->makeListing($store);
        $guest = $this->makeUser('customer', ['name' => 'Anna Traveller']);
        $id = $this->review($seller, $listing, $guest);

        $this->api('POST', "reviews/{$listing->category}/{$listing->url}/reviews/{$id}/reply", ['message' => 'Thank you!'], $seller)
            ->assertCreated()->assertJsonPath('data.attributes.name', 'Atlas Scooters Co');
        $this->assertSame('Atlas Scooters Co', DB::table('reviewreplies')->where('review_id', $id)->value('name'));

        // A reply saved before the fix (personal name) and the reviewer's own reply
        DB::table('reviewreplies')->insert([
            ['review_id' => $id, 'user_id' => $seller->id, 'message' => 'Old reply', 'name' => 'Private Person Name', 'email' => 'x@test.local', 'status' => 'published', 'created_at' => now(), 'updated_at' => now()],
            ['review_id' => $id, 'user_id' => $guest->id, 'message' => 'Guest reply', 'name' => 'Anna Traveller', 'email' => 'y@test.local', 'status' => 'published', 'created_at' => now(), 'updated_at' => now()],
        ]);
        $replies = collect($this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->json('data.attributes.reviewslistings.0.replies'));
        $this->assertSame(['Atlas Scooters Co', 'Atlas Scooters Co', 'Anna Traveller'], $replies->pluck('name')->all());
        $this->assertNotContains('Private Person Name', $replies->pluck('name')->all());
    }
}

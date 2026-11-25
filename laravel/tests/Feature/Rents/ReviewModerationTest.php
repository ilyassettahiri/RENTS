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
}

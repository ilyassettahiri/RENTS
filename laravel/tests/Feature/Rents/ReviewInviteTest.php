<?php

namespace Tests\Feature\Rents;

use App\Mail\NewReviewSellerMail;
use App\Mail\ReviewRequestMail;
use App\Models\Reservation;
use App\Support\ReviewInvite;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * One-tap review link (2026-11-30): travellers who booked as guests can review without signing in.
 * 70 completed bookings had given 0 reviews: the email asked them to sign in to an account whose
 * password they never saw.
 */
class ReviewInviteTest extends RentsTestCase
{
    private function link(int $reservationId): array
    {
        $exp = now()->addDays(10)->timestamp;
        return ['exp' => $exp, 'sig' => ReviewInvite::signature($reservationId, $exp)];
    }

    private function completedBooking(array $attributes = []): array
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'completed', now()->subDays(4), now()->subDay(), $attributes);
        return [$listing, $id];
    }

    public function test_a_guest_reviews_from_the_link_without_signing_in(): void
    {
        [$listing, $id] = $this->completedBooking();
        DB::table('reservations')->where('id', $id)->update(['first_name' => 'anna', 'last_name' => 'keller']); // as typed at checkout
        $q = $this->link($id);

        $this->api('GET', "review-invite/{$id}?" . http_build_query($q))->assertOk()
            ->assertJsonPath('data.can_review', true)
            ->assertJsonPath('data.listing.title', $listing->title);

        $this->api('POST', "review-invite/{$id}", $q + ['rating' => 5, 'description' => 'Great scooter and a friendly team.'])->assertStatus(201);

        $review = DB::table('reviews')->where('reservation_id', $id)->first();
        $this->assertNotNull($review);
        $this->assertSame('Anna K.', $review->name);
        $this->assertSame('published', $review->status);
        $this->assertSame($listing->id, (int) $review->listing_id);
        Mail::assertQueued(NewReviewSellerMail::class);

        // It shows on the listing page, and the link can't be used twice
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertJsonPath('data.attributes.total_reviews', 1);
        $this->api('POST', "review-invite/{$id}", $q + ['rating' => 1, 'description' => 'Trying a second review.'])->assertStatus(422)->assertJsonPath('reason', 'already_reviewed');
        $this->api('GET', "review-invite/{$id}?" . http_build_query($q))->assertJsonPath('data.reason', 'already_reviewed');
    }

    public function test_a_changed_expired_or_borrowed_link_is_refused(): void
    {
        [, $id] = $this->completedBooking();
        [, $other] = $this->completedBooking();
        $q = $this->link($id);
        $body = ['rating' => 5, 'description' => 'Should never be saved here.'];

        $this->api('POST', "review-invite/{$other}", $q + $body)->assertForbidden(); // another booking's link
        $this->api('POST', "review-invite/{$id}", ['exp' => $q['exp'], 'sig' => str_repeat('a', 64)] + $body)->assertForbidden();
        $this->api('POST', "review-invite/{$id}", ['exp' => $q['exp'] + 1, 'sig' => $q['sig']] + $body)->assertForbidden(); // expiry changed
        $past = now()->subDay()->timestamp;
        $this->api('POST', "review-invite/{$id}", ['exp' => $past, 'sig' => ReviewInvite::signature($id, $past)] + $body)->assertForbidden();
        $this->api('GET', "review-invite/{$id}")->assertForbidden();

        $this->assertSame(0, DB::table('reviews')->whereIn('reservation_id', [$id, $other])->count());
    }

    public function test_cancelled_or_not_started_bookings_cannot_be_reviewed(): void
    {
        [, $cancelled] = $this->completedBooking();
        DB::table('reservations')->where('id', $cancelled)->update(['status' => 'canceled']);
        [, $future] = $this->completedBooking();
        DB::table('reservations')->where('id', $future)->update(['status' => 'upcoming', 'reservationstart' => now()->addDays(5), 'reservationsend' => now()->addDays(7)]);

        foreach ([$cancelled, $future] as $id) {
            $q = $this->link($id);
            $this->api('GET', "review-invite/{$id}?" . http_build_query($q))->assertJsonPath('data.can_review', false)->assertJsonPath('data.reason', 'not_started');
            $this->api('POST', "review-invite/{$id}", $q + ['rating' => 5, 'description' => 'Not allowed for this booking.'])->assertStatus(422);
        }
        $this->assertSame(0, DB::table('reviews')->whereIn('reservation_id', [$cancelled, $future])->count());
    }

    public function test_the_review_email_carries_the_one_tap_link(): void
    {
        [, $id] = $this->completedBooking();
        $reservation = Reservation::with('listing')->find($id);
        $mail = new ReviewRequestMail($reservation);

        $this->assertMatchesRegularExpression('#^https://rents\.ma/(en|fr)/review/' . $id . '\?exp=\d+&sig=[a-f0-9]{64}$#', $mail->reviewUrl);
        parse_str(parse_url($mail->reviewUrl, PHP_URL_QUERY), $q);
        $this->assertTrue(ReviewInvite::valid($id, $q['exp'], $q['sig']));
        $this->assertStringContainsString(e($mail->reviewUrl), $mail->render()); // HTML-escaped in the email (&amp;)
    }

    public function test_the_seller_gets_the_one_tap_links_for_a_completed_booking_only(): void
    {
        [$listing, $id] = $this->completedBooking();
        $seller = \App\Models\User::find($listing->user_id);

        $links = $this->api('GET', "reservations/{$id}", [], $seller, true)->assertOk()->json('data.attributes.review_links');
        $this->assertMatchesRegularExpression('#^https://rents\.ma/fr/review/' . $id . '\?exp=\d+&sig=[a-f0-9]{64}$#', $links['fr']);
        $this->assertStringStartsWith("https://rents.ma/en/review/{$id}?", $links['en']);
        parse_str(parse_url($links['en'], PHP_URL_QUERY), $q);
        $this->assertTrue(ReviewInvite::valid($id, $q['exp'], $q['sig']));

        // Not before the rental is over
        DB::table('reservations')->where('id', $id)->update(['status' => 'active']);
        $this->assertNull($this->api('GET', "reservations/{$id}", [], $seller, true)->json('data.attributes.review_links'));
    }
}

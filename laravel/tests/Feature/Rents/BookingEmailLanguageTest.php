<?php

namespace Tests\Feature\Rents;

use App\Mail\PickupReminderMail;
use App\Mail\ReservationCancelledMail;
use App\Mail\ReservationConfirmationMail;
use App\Mail\ReviewRequestMail;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Customer emails are sent in the language of the site the customer booked on, not guessed from
 * the nationality they typed (2026-12-06). Older bookings without one keep the nationality rule.
 */
class BookingEmailLanguageTest extends RentsTestCase
{
    private function book(array $override): Reservation
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(60), now()->addDays(62), $override))
            ->assertOk();

        return Reservation::withoutGlobalScopes()->where('listing_id', $listing->id)->firstOrFail();
    }

    public function test_booking_on_the_french_site_gets_french_emails_whatever_the_nationality(): void
    {
        Mail::fake();
        $booking = $this->book(['nationality' => 'Canadian', 'locale' => 'fr']);

        $this->assertSame('fr', $booking->locale);
        foreach ([new ReservationConfirmationMail($booking), new ReservationCancelledMail($booking), new PickupReminderMail($booking), new ReviewRequestMail($booking)] as $mail) {
            $this->assertSame('fr', $mail->lang, get_class($mail));
        }
        $this->assertStringContainsString('Confirmation de réservation', (new ReservationConfirmationMail($booking))->build()->subject);
    }

    public function test_booking_on_the_english_site_gets_english_emails_even_for_french_nationals(): void
    {
        Mail::fake();
        $booking = $this->book(['nationality' => 'French', 'locale' => 'en']);

        $this->assertSame('en', (new ReservationConfirmationMail($booking))->lang);
        $this->assertSame('en', (new ReviewRequestMail($booking))->lang);
    }

    public function test_without_a_language_the_nationality_rule_still_applies(): void
    {
        Mail::fake();
        $french = $this->book(['nationality' => 'French']);
        $british = $this->book(['nationality' => 'British']);

        $this->assertNull($french->locale);
        $this->assertSame('fr', (new ReservationConfirmationMail($french))->lang);
        $this->assertSame('en', (new ReservationConfirmationMail($british))->lang);
    }

    public function test_an_unknown_language_is_refused(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(60), now()->addDays(62), ['locale' => 'de']))
            ->assertStatus(422)->assertJsonValidationErrors('locale');
        $this->assertSame(0, DB::table('reservations')->where('listing_id', $listing->id)->count());
    }
}

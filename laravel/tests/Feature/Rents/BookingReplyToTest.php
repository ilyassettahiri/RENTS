<?php

namespace Tests\Feature\Rents;

use App\Mail\NewBookingSellerMail;
use App\Mail\PickupReminderMail;
use App\Mail\ReservationConfirmationMail;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;

/**
 * Booking emails are sent from contact@rents.ma; replies go to the right person: the company
 * for the traveller's emails, the traveller for the company's "new booking" email.
 */
class BookingReplyToTest extends RentsTestCase
{
    private function booking(array $store = [], array $booking = []): Reservation
    {
        $seller = $this->makeUser('seller', ['email' => 'owner@company.test']);
        $listing = $this->makeListing($this->makeStore($seller, $store));
        $start = now()->addDays(3)->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', $start, $start->copy()->addDays(2), array_merge([
            'name' => 'anna keller', 'email' => 'anna@traveller.test', 'phone' => '+491700000000',
        ], $booking));

        return Reservation::with(['listing.user', 'user'])->find($id);
    }

    private function built($mail)
    {
        $mail->render(); // runs build(), where the reply-to is set

        return $mail;
    }

    public function test_traveller_emails_reply_to_the_company_store_email(): void
    {
        $r = $this->booking(['email' => 'hello@company.test', 'name' => 'Scooters Test']);

        $this->assertTrue($this->built(new ReservationConfirmationMail($r))->hasReplyTo('hello@company.test', 'Scooters Test'));
        $this->assertTrue($this->built(new PickupReminderMail($r))->hasReplyTo('hello@company.test'));
    }

    public function test_without_a_store_email_the_owner_email_is_used(): void
    {
        $r = $this->booking(['email' => null]);

        $this->assertTrue($this->built(new ReservationConfirmationMail($r))->hasReplyTo('owner@company.test'));
    }

    public function test_the_new_booking_email_replies_to_the_traveller(): void
    {
        $r = $this->booking();

        $this->assertTrue($this->built(new NewBookingSellerMail($r))->hasReplyTo('anna@traveller.test', 'Anna Keller'));
    }

    public function test_no_valid_address_means_no_reply_to(): void
    {
        $r = $this->booking([], ['email' => 'not-an-email']);
        DB::table('users')->where('id', $r->user_id)->update(['email' => 'also-bad']);
        $r = Reservation::with(['listing.user', 'user'])->find($r->id);

        $this->assertFalse($this->built(new NewBookingSellerMail($r))->hasReplyTo('not-an-email'));
        $this->assertEmpty($this->built(new NewBookingSellerMail($r))->replyTo);
    }
}

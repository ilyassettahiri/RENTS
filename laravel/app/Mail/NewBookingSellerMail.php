<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class NewBookingSellerMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public string $lang;

    /**
     * Create a new message instance.
     */
    public function __construct(Reservation $reservation)
    {
        $this->reservation = $reservation;
        // The store owner's language (see User::sellerLocale)
        $owner = optional($reservation->listing)->user;
        $this->lang = $owner ? $owner->sellerLocale() : 'fr';
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = $this->lang === 'fr'
            ? '🔔 Nouvelle réservation n°' . $this->reservation->id . ' - Rents.ma'
            : '🔔 New Booking Received #' . $this->reservation->id . ' - Rents.ma';

        // Replies go to the traveller who booked (see App\Support\BookingReplyTo)
        if ($replyTo = \App\Support\BookingReplyTo::traveller($this->reservation)) {
            $this->replyTo($replyTo[0], $replyTo[1]);
        }

        return $this->subject($subject)
                    ->view('emails.new_booking_seller');
    }
}

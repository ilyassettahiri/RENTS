<?php

namespace App\Mail;

use App\Models\Reservation;
use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReservationConfirmationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public ?Listing $listing;
    public string $lang;

    /**
     * Create a new message instance.
     *
     * @param Reservation $reservation
     * @param Listing|null $listing
     */
    public function __construct(Reservation $reservation, ?Listing $listing = null)
    {
        $this->reservation = $reservation;
        // Automatically load the associated listing if not explicitly provided
        $this->listing = $listing ?? $reservation->listing;
        // French for Moroccan, French, Belgian... customers (same rule as the review request)
        $this->lang = ReviewRequestMail::languageFor($reservation->nationality);
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = $this->lang === 'fr'
            ? 'Confirmation de réservation n°' . $this->reservation->id . ' - Rents.ma'
            : 'Booking Confirmation #' . $this->reservation->id . ' - Rents.ma';

        // Replies go to the company of the booking (see App\Support\BookingReplyTo)
        if ($replyTo = \App\Support\BookingReplyTo::company($this->reservation)) {
            $this->replyTo($replyTo[0], $replyTo[1]);
        }

        return $this->subject($subject)
                    ->view('emails.reservation_confirmation');
    }
}

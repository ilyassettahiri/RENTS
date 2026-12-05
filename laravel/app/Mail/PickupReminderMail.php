<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PickupReminderMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public string $lang;

    /**
     * Create a new message instance.
     *
     * @param Reservation $reservation
     */
    public function __construct(Reservation $reservation)
    {
        $this->reservation = $reservation;
        // French for Moroccan, French, Belgian... customers (same rule as the other customer emails)
        $this->lang = ReviewRequestMail::languageForReservation($reservation);
    }

    /**
     * Build the message.
     */
    public function build()
    {
        // Activities, tours and services start on site: no "rental" or scooter in the subject
        $onSite = \App\Support\BookingKind::onSite(optional($this->reservation->listing)->category);
        if ($onSite) {
            $subject = $this->lang === 'fr'
                ? 'Rappel : votre réservation n°' . $this->reservation->id . ", c'est demain ! 📍 - RENTS.ma"
                : 'Reminder: Your Booking #' . $this->reservation->id . ' Is Tomorrow! 📍 - RENTS.ma';
        } else {
            $subject = $this->lang === 'fr'
                ? 'Rappel : votre location n°' . $this->reservation->id . ' commence demain ! 🛵 - RENTS.ma'
                : 'Reminder: Your Rental #' . $this->reservation->id . ' Starts Tomorrow! 🛵 - RENTS.ma';
        }

        // Replies go to the company of the booking (see App\Support\BookingReplyTo)
        if ($replyTo = \App\Support\BookingReplyTo::company($this->reservation)) {
            $this->replyTo($replyTo[0], $replyTo[1]);
        }

        return $this->subject($subject)
                    ->view('emails.pickup_reminder');
    }
}

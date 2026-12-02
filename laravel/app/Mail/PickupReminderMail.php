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
        $this->lang = ReviewRequestMail::languageFor($reservation->nationality);
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = $this->lang === 'fr'
            ? 'Rappel : votre location n°' . $this->reservation->id . ' commence demain ! 🛵 - Rents.ma'
            : 'Reminder: Your Rental #' . $this->reservation->id . ' Starts Tomorrow! 🛵 - Rents.ma';

        // Replies go to the company of the booking (see App\Support\BookingReplyTo)
        if ($replyTo = \App\Support\BookingReplyTo::company($this->reservation)) {
            $this->replyTo($replyTo[0], $replyTo[1]);
        }

        return $this->subject($subject)
                    ->view('emails.pickup_reminder');
    }
}

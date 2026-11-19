<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ReservationCancelledMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public string $reason;
    public string $lang;

    /**
     * Create a new message instance.
     *
     * @param Reservation $reservation
     * @param string $reason
     */
    public function __construct(Reservation $reservation, string $reason = 'Cancelled as requested')
    {
        $this->reservation = $reservation;
        $this->reason = $reason;
        // French for Moroccan, French, Belgian... customers (same rule as the other customer emails)
        $this->lang = ReviewRequestMail::languageFor($reservation->nationality);
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = $this->lang === 'fr'
            ? 'Réservation n°' . $this->reservation->id . ' annulée - Rents.ma'
            : 'Booking #' . $this->reservation->id . ' Cancelled - Rents.ma';

        return $this->subject($subject)
                    ->view('emails.reservation_cancelled');
    }
}

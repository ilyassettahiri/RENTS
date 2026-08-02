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
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject('Booking #' . $this->reservation->id . ' Cancelled - Rents.ma')
                    ->view('emails.reservation_cancelled');
    }
}

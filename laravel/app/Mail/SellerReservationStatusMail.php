<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class SellerReservationStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public string $status;

    /**
     * Create a new message instance.
     */
    public function __construct(Reservation $reservation, string $status)
    {
        $this->reservation = $reservation;
        $this->status = $status;
    }

    /**
     * Build the message with dynamic subject lines based on status.
     */
    public function build()
    {
        $subjects = [
            'active'       => '🛵 Rental Started - Booking #' . $this->reservation->id,
            'ending_today' => '⏳ Rental Return Due Today - Booking #' . $this->reservation->id,
            'completed'    => '🎉 Rental Completed - Booking #' . $this->reservation->id,
            'upcoming'     => '📅 Upcoming Rental Confirmed - Booking #' . $this->reservation->id,
            'overdue'      => '⚠️ Vehicle Not Returned - Booking #' . $this->reservation->id,
        ];

        $subject = ($subjects[$this->status] ?? 'Booking Status Update #' . $this->reservation->id) . ' | Rents.ma';

        return $this->subject($subject)
                    ->view('emails.seller_reservation_status');
    }
}

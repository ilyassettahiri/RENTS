<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class CustomerCancelledSellerMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public ?string $cancelReason;

    /**
     * Create a new message instance.
     */
    public function __construct(Reservation $reservation, ?string $cancelReason = null)
    {
        $this->reservation = $reservation;
        $this->cancelReason = $cancelReason;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject('❌ Booking Cancelled by Renter #' . $this->reservation->id . ' - Rents.ma')
                    ->view('emails.customer_cancelled_seller');
    }
}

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
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject('Booking Confirmation #' . $this->reservation->id . ' - Rents.ma')
                    ->view('emails.reservation_confirmation');
    }
}

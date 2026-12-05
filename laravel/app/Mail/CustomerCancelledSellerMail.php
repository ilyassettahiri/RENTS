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
    public string $lang;

    /**
     * Create a new message instance.
     */
    public function __construct(Reservation $reservation, ?string $cancelReason = null)
    {
        $this->reservation = $reservation;
        $this->cancelReason = $cancelReason;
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
            ? '❌ Réservation n°' . $this->reservation->id . ' annulée par le client - RENTS.ma'
            : '❌ Booking #' . $this->reservation->id . ' cancelled by the customer - RENTS.ma';

        return $this->subject($subject)
                    ->view('emails.customer_cancelled_seller');
    }
}

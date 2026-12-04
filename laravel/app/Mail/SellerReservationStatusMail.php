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
    public string $lang;

    /**
     * Create a new message instance.
     */
    public function __construct(Reservation $reservation, string $status)
    {
        $this->reservation = $reservation;
        $this->status = $status;
        // The store owner's language (see User::sellerLocale)
        $owner = optional($reservation->listing)->user;
        $this->lang = $owner ? $owner->sellerLocale() : 'fr';
    }

    /**
     * Build the message with dynamic subject lines based on status.
     */
    public function build()
    {
        $id = $this->reservation->id;
        $subjects = $this->lang === 'fr' ? [
            'active'       => '🛵 Location commencée - Réservation n°' . $id,
            'ending_today' => '⏳ Retour prévu aujourd\'hui - Réservation n°' . $id,
            'completed'    => '🎉 Location terminée - Réservation n°' . $id,
            'upcoming'     => '📅 Location à venir confirmée - Réservation n°' . $id,
            'overdue'      => '⚠️ Location non rendue - Réservation n°' . $id,
        ] : [
            'active'       => '🛵 Rental Started - Booking #' . $id,
            'ending_today' => '⏳ Rental Return Due Today - Booking #' . $id,
            'completed'    => '🎉 Rental Completed - Booking #' . $id,
            'upcoming'     => '📅 Upcoming Rental Confirmed - Booking #' . $id,
            'overdue'      => '⚠️ Vehicle Not Returned - Booking #' . $id,
        ];
        $fallback = $this->lang === 'fr' ? 'Mise à jour de la réservation n°' . $id : 'Booking Status Update #' . $id;

        $subject = ($subjects[$this->status] ?? $fallback) . ' | RENTS.ma';

        return $this->subject($subject)
                    ->view('emails.seller_reservation_status');
    }
}

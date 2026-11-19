<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Dashboard bell (database + broadcast) when a booking's return date has passed and the vehicle
 * is not marked as returned. The email goes separately (SellerReservationStatusMail 'overdue').
 */
class ReservationOverdueNotification extends Notification
{
    use Queueable;

    protected $reservation;

    public function __construct($reservation)
    {
        $this->reservation = $reservation;
    }

    public function via($notifiable)
    {
        return ['database', 'broadcast'];
    }

    public function toArray($notifiable)
    {
        return [
            'reservation_id' => $this->reservation->id,
            'customer_name'  => $this->reservation->name ?? 'Customer',
            'listing_title'  => $this->reservation->listing->title ?? 'Your Rental',
            'message'        => "Reservation #{$this->reservation->id} ({$this->reservation->name}) was due back and is not marked as returned.",
            'type'           => 'overdue',
            'url'            => "/reservation/detail-reservation/{$this->reservation->id}",
        ];
    }

    // The live (broadcast) notification's "type". Without it Laravel sends the class name, so the
    // dashboard bell never recognised it (generic title and icon).
    public function broadcastType()
    {
        return 'overdue';
    }
}

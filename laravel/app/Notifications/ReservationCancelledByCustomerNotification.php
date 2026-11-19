<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

/**
 * Dashboard bell (database + broadcast) when a customer cancels their own booking from rents.ma.
 * The email goes separately (CustomerCancelledSellerMail).
 */
class ReservationCancelledByCustomerNotification extends Notification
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
        $name = $this->reservation->name ?: 'A customer';

        return [
            'reservation_id' => $this->reservation->id,
            'customer_name'  => $name,
            'listing_title'  => $this->reservation->listing->title ?? 'Your Rental',
            'message'        => "{$name} cancelled reservation #{$this->reservation->id}. The dates are free again.",
            'type'           => 'canceled',
            'url'            => "/reservation/detail-reservation/{$this->reservation->id}",
        ];
    }

    // The live (broadcast) notification's "type". Without it Laravel sends the class name, so the
    // dashboard bell never recognised it (generic title and icon).
    public function broadcastType()
    {
        return 'canceled';
    }
}

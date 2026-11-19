<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class ReservationEndingTodayNotification extends Notification
{
    use Queueable;

    protected $reservation;

    public function __construct($reservation)
    {
        $this->reservation = $reservation;
    }

    public function via($notifiable)
    {
        // No 'mail' here: the status job (ProcessReservationStatuses) already emails the seller
        // with SellerReservationStatusMail, so sellers got two emails for every status change.
        // This notification feeds the dashboard bell (broadcast) and the database only.
        return ['database', 'broadcast'];
    }

    public function toMail($notifiable)
    {
        $listingTitle = $this->reservation->listing->title ?? 'Your Rental Listing';
        $customerName = $this->reservation->name ?? $this->reservation->user->name ?? 'Customer';
        $actionUrl = "https://accounts.rents.ma/reservation/detail-reservation/{$this->reservation->id}";

        return (new MailMessage)
            ->subject("Checkout Today: Reservation #{$this->reservation->id}")
            ->view('emails.reservation_ending_today', [
                'notifiable'   => $notifiable,
                'reservation'  => $this->reservation,
                'listingTitle' => $listingTitle,
                'customerName' => $customerName,
                'actionUrl'    => $actionUrl,
            ]);
    }

    public function toArray($notifiable)
    {
        return [
            'reservation_id' => $this->reservation->id,
            'customer_name'  => $this->reservation->name ?? 'Customer',
            'listing_title'  => $this->reservation->listing->title ?? 'Your Rental',
            'message'        => "Reservation #{$this->reservation->id} ends today.",
            'type'           => 'ending_today',
            'url'            => "/reservation/detail-reservation/{$this->reservation->id}",
        ];
    }

    // The live (broadcast) notification's "type". Without it Laravel sends the class name, so the
    // dashboard bell never recognised it (generic title and icon).
    public function broadcastType()
    {
        return 'ending_today';
    }
}

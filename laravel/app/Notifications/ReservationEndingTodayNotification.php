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
        return ['mail', 'database', 'broadcast'];
    }

    public function toMail($notifiable)
    {
        $listingTitle = $this->reservation->listing->title ?? 'Your Rental';
        $customerName = $this->reservation->name ?? 'Customer';

        return (new MailMessage)
            ->subject("Checkout Today: Reservation #{$this->reservation->id}")
            ->greeting("Hello {$notifiable->name},")
            ->line("Reservation #{$this->reservation->id} for **{$listingTitle}** with **{$customerName}** ends today.")
            ->line("Please coordinate return inspection and check-out with the customer.")
            ->action('View Reservation Details', url("/reservation/detail-reservation/{$this->reservation->id}"))
            ->line('Thank you for using rents.ma!');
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
}

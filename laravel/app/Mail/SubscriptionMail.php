<?php

namespace App\Mail;

use App\Models\Onlinestore;
use App\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Phase 3B subscription emails to a company, in its language (User::sellerLocale):
 *   remind_7 / remind_1 -> 7 days and 1 day before the paid (or free) month ends
 *   remind              -> sent by hand by the super-admin (admin dashboard), with the end date
 *   overdue             -> the month ended; listings stay online for the grace days
 *   hidden              -> grace days over; listings hidden until payment
 *   paid                -> payment recorded by the super-admin, with the new end date
 */
class SubscriptionMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Onlinestore $store;
    public string $event;
    public ?Payment $payment;
    public string $lang;

    public function __construct(Onlinestore $store, string $event, ?Payment $payment = null)
    {
        $this->store = $store;
        $this->event = $event;
        $this->payment = $payment;
        $owner = $store->user;
        $this->lang = $owner ? $owner->sellerLocale() : 'fr';
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $name = $this->store->name ?: ($fr ? 'votre boutique' : 'your store');
        $trial = $this->store->subscription_status === 'trial';
        $subject = match ($this->event) {
            'remind_7' => $fr ? ($trial ? "Votre mois offert se termine dans 7 jours - {$name}" : "Votre abonnement se termine dans 7 jours - {$name}")
                              : ($trial ? "Your free month ends in 7 days - {$name}" : "Your subscription ends in 7 days - {$name}"),
            'remind_1' => $fr ? "Dernier jour : renouvelez l'abonnement de {$name}" : "Last day: renew the subscription of {$name}",
            // sent by hand from the admin dashboard, any time before the end
            'remind' => $fr ? "Rappel : abonnement de {$name} - RENTS.ma" : "Reminder: subscription of {$name} - RENTS.ma",
            'overdue' => $fr ? "Paiement en attente pour {$name} - vos annonces restent en ligne quelques jours" : "Payment due for {$name} - your listings stay online a few more days",
            'hidden' => $fr ? "Vos annonces sont masquées sur RENTS.ma - {$name}" : "Your listings are hidden on RENTS.ma - {$name}",
            default => $fr ? "Paiement reçu, merci ! - {$name}" : "Payment received, thank you! - {$name}",
        };

        return $this->subject($subject)->view('emails.subscription');
    }
}

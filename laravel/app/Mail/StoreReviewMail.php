<?php

namespace App\Mail;

use App\Models\Onlinestore;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Store approval emails (phase 3A), in the recipient's language.
 *   received  -> the company, after it created its store
 *   approved / rejected / suspended -> the company, after the super-admin's decision
 *   admin_new -> the super-admin, when a store is created or a rejected one is updated
 */
class StoreReviewMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Onlinestore $store;
    public string $event;
    public bool $resubmitted;
    public string $lang;

    public function __construct(Onlinestore $store, string $event, ?User $recipient = null, bool $resubmitted = false)
    {
        $this->store = $store;
        $this->event = $event;
        $this->resubmitted = $resubmitted;
        $who = $recipient ?: $store->user;
        $this->lang = $who ? $who->sellerLocale() : 'fr';
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $name = $this->store->name ?: ($fr ? 'votre boutique' : 'your store');
        $subject = match ($this->event) {
            'admin_new' => ($this->resubmitted ? ($fr ? 'Demande mise à jour : ' : 'Updated application: ') : ($fr ? 'Nouvelle boutique à valider : ' : 'New store to review: ')) . $name,
            'received' => $fr ? 'Votre boutique est en cours de validation - RENTS.ma' : 'Your store is under review - RENTS.ma',
            'approved' => $fr ? "🎉 {$name} est approuvée sur RENTS.ma" : "🎉 {$name} is approved on RENTS.ma",
            'suspended' => $fr ? "Votre boutique {$name} est suspendue - RENTS.ma" : "Your store {$name} is suspended - RENTS.ma",
            default => $fr ? "Modifications nécessaires pour {$name} - RENTS.ma" : "Changes needed for {$name} - RENTS.ma",
        };

        return $this->subject($subject)->view('emails.store_review');
    }
}

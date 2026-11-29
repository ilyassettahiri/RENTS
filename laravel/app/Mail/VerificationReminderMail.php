<?php

namespace App\Mail;

use App\Models\Onlinestore;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Reminder to a company that hasn't finished its verification (verification:remind): what is
 * missing, and a button to its Verification page. $state: incomplete | ready | changes_requested.
 */
class VerificationReminderMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /** @param string[] $missing labels in the company's language */
    public function __construct(public Onlinestore $store, public string $state, public array $missing, public string $lang = 'fr')
    {
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $subject = match ($this->state) {
            'changes_requested' => $fr ? 'Un document à remplacer pour publier votre boutique' : 'One document to replace to publish your store',
            'ready' => $fr ? 'Dernière étape : envoyez votre demande à Rents.ma' : 'Last step: send your application to Rents.ma',
            default => $fr ? 'Terminez la vérification de votre société sur Rents.ma' : 'Finish verifying your company on Rents.ma',
        };
        return $this->subject($subject)->view('emails.verification-reminder');
    }
}

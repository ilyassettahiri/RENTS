<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/** The account was suspended (with the reason) or reactivated by rents.ma (admin dashboard). */
class AccountStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public string $lang;

    public function __construct(public User $user, public string $event, public ?string $reason = null)
    {
        $this->lang = $user->sellerLocale() === 'en' ? 'en' : 'fr';
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $subject = $this->event === 'suspended'
            ? ($fr ? 'Votre compte Rents.ma est suspendu' : 'Your Rents.ma account is suspended')
            : ($fr ? 'Votre compte Rents.ma est de nouveau actif' : 'Your Rents.ma account is active again');

        return $this->subject($subject)->view('emails.account-status');
    }
}

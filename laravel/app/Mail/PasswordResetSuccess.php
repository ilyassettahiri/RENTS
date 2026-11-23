<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetSuccess extends Mailable
{
    use Queueable, SerializesModels;

    public $user;

    public string $lang;

    /**
     * Create a new message instance.
     *
     * @param $user
     */
    public function __construct($user)
    {
        $this->user = $user;
        // French for French-speaking customers, like the booking emails (it was English only)
        $this->lang = method_exists($user, 'preferredLocale') ? $user->preferredLocale() : 'en';
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this
            ->subject($this->lang === 'fr'
                ? 'Votre mot de passe a été modifié - RENTS.ma'
                : 'Your password has been changed - RENTS.ma')
            ->view('emails.password_reset_success');
    }
}

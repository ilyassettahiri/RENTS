<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class WelcomeMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public User $user;
    public string $lang;

    /**
     * Create a new message instance.
     *
     * @param User $user
     */
    public function __construct(User $user)
    {
        $this->user = $user;
        // French for Moroccan, French, Belgian... customers (same rule as the other customer emails)
        $this->lang = ReviewRequestMail::languageFor($user->nationality);
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject($this->lang === 'fr' ? 'Bienvenue sur Rents.ma ! 🚗🛵' : 'Welcome to Rents.ma! 🚗🛵')
                    ->view('emails.welcome');
    }
}

<?php

namespace App\Notifications\Auth;

use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\Lang;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends ResetPassword
{
    use Queueable;

    protected $url;
    /**
     * Create a notification instance.
     *
     * @param  string  $token
     * @return void
     */
    public function __construct($token)
    {
        $this->token = $token;
        $this->url = request()->input('redirect_url');
        // Send in French when the reset link is French, so Laravel's own layout lines (the "trouble
        // clicking the button" footer, "All rights reserved") use lang/fr.json too.
        if (preg_match('#/fr(/|$)#', (string) parse_url((string) $this->url, PHP_URL_PATH))) {
            $this->locale = 'fr';
        }
    }
    /**
     * Get the mail representation of the notification.
     *
     * @param  mixed  $notifiable
     * @return \Illuminate\Notifications\Messages\MailMessage
     */
    public function toMail($notifiable)
    {
        if (static::$toMailCallback) {
            return call_user_func(static::$toMailCallback, $notifiable, $this->token);
        }

        // Was English only. The reset link already points to the visitor's language
        // (/fr/auth/password-reset or /en/...), so the email follows it.
        $fr = (bool) preg_match('#/fr(/|$)#', (string) parse_url((string) $this->url, PHP_URL_PATH));
        $tr = fn (string $en, string $frText) => $fr ? $frText : $en;
        $minutes = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');

        // urlencode: an address like name+tag@gmail.com broke the link ("+" became a space)
        $link = url("{$this->url}?token={$this->token}&email=".urlencode($notifiable->getEmailForPasswordReset()));

        return (new MailMessage)
            ->subject($tr('Set or reset your RENTS.ma password', 'Créez ou réinitialisez votre mot de passe RENTS.ma'))
            ->greeting($tr('Hello,', 'Bonjour,'))
            ->line($tr(
                'We received a request to set or reset the password of your RENTS.ma account.',
                'Nous avons reçu une demande pour créer ou réinitialiser le mot de passe de votre compte RENTS.ma.'
            ))
            ->line($tr(
                'Booked as a guest? Choose a password here to see and manage your bookings.',
                'Vous avez réservé sans compte ? Choisissez ici un mot de passe pour voir et gérer vos réservations.'
            ))
            ->action($tr('Choose my password', 'Choisir mon mot de passe'), $link)
            ->line($tr("This link expires in {$minutes} minutes.", "Ce lien expire dans {$minutes} minutes."))
            ->line($tr(
                'If you did not ask for this, you can ignore this email.',
                "Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail."
            ))
            ->salutation($tr('The RENTS.ma team', "L'équipe RENTS.ma"));
    }
}

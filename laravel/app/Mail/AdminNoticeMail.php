<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/** A short notice to the rents.ma team (e.g. a payment receipt to confirm), with a link. */
class AdminNoticeMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public string $noticeSubject, public string $noticeText, public string $link, public string $lang = 'fr')
    {
    }

    public function build()
    {
        return $this->subject($this->noticeSubject . ' - Rents.ma')->view('emails.admin-notice');
    }
}

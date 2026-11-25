<?php

namespace App\Mail;

use App\Models\Onlinestore;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * A message written by the rents.ma team to one company, from its page in the admin dashboard
 * (POST admin/stores/{id}/message). Plain text: line breaks kept, no HTML. Replies go to the
 * address emails are sent from.
 */
class CompanyMessageMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Onlinestore $store,
        public string $messageSubject,
        public string $messageText,
        public string $lang = 'fr',
    ) {
    }

    public function build()
    {
        return $this->subject($this->messageSubject . ' - Rents.ma')->view('emails.company-message');
    }
}

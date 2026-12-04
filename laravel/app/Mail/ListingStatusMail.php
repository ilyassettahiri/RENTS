<?php

namespace App\Mail;

use App\Models\Listing;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ListingStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Listing $listing;
    public string $status; // 'approved' or 'rejected'
    public ?string $reason;
    public string $lang;

    /**
     * Create a new message instance.
     */
    public function __construct(Listing $listing, string $status = 'active', ?string $reason = null)
    {
        $this->listing = $listing;
        $this->status = strtolower($status);
        $this->reason = $reason;
        // The store owner's language (see User::sellerLocale)
        $owner = $listing->user;
        $this->lang = $owner ? $owner->sellerLocale() : 'fr';
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $fr = $this->lang === 'fr';
        $title = $this->listing->title ?? ($fr ? 'Votre annonce' : 'Your Listing');

        if ($fr) {
            $subject = $this->status === 'active'
                ? "🎉 Bonne nouvelle ! Votre annonce « {$title} » est en ligne - RENTS.ma"
                : "⚠️ Action requise : modifications demandées pour « {$title} » - RENTS.ma";
        } else {
            $subject = $this->status === 'active'
                ? "🎉 Great News! Your listing \"{$title}\" is now Live - RENTS.ma"
                : "⚠️ Action Needed: Update requested for \"{$title}\" - RENTS.ma";
        }

        return $this->subject($subject)
                    ->view('emails.listing_status');
    }
}

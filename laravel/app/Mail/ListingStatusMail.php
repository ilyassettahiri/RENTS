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

    /**
     * Create a new message instance.
     */
    public function __construct(Listing $listing, string $status = 'approved', ?string $reason = null)
    {
        $this->listing = $listing;
        $this->status = strtolower($status);
        $this->reason = $reason;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $title = $this->listing->title ?? 'Your Listing';

        $subject = $this->status === 'approved'
            ? "🎉 Great News! Your listing \"{$title}\" is now Live - Rents.ma"
            : "⚠️ Action Needed: Update requested for \"{$title}\" - Rents.ma";

        return $this->subject($subject)
                    ->view('emails.listing_status');
    }
}

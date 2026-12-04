<?php

namespace App\Mail;

use App\Models\Review;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class NewReviewSellerMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Review $review;
    public string $lang;

    /**
     * Create a new message instance.
     */
    public function __construct(Review $review)
    {
        $this->review = $review;
        // The store owner's language (see User::sellerLocale)
        $owner = optional($review->listing)->user;
        $this->lang = $owner ? $owner->sellerLocale() : 'fr';
    }

    /**
     * Build the message.
     */
    public function build()
    {
        // "4.0" from the decimal column, shown as 4 (or 4.5)
        $rating = rtrim(rtrim(number_format((float) ($this->review->rating ?? 5), 1), '0'), '.');
        $fr = $this->lang === 'fr';
        $listingTitle = $this->review->listing->title ?? ($fr ? 'votre annonce' : 'your listing');
        $subject = $fr
            ? "⭐ Nouvel avis {$rating}/5 pour \"{$listingTitle}\" - RENTS.ma"
            : "⭐ New {$rating}-Star Review for \"{$listingTitle}\" - RENTS.ma";

        return $this->subject($subject)
                    ->view('emails.new_review_seller');
    }
}

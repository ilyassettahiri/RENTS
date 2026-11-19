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

    /**
     * Create a new message instance.
     */
    public function __construct(Review $review)
    {
        $this->review = $review;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        // "4.0" from the decimal column, shown as 4 (or 4.5)
        $rating = rtrim(rtrim(number_format((float) ($this->review->rating ?? 5), 1), '0'), '.');
        $listingTitle = $this->review->listing->title ?? 'your listing';

        return $this->subject("⭐ New {$rating}-Star Review for \"{$listingTitle}\" - Rents.ma")
                    ->view('emails.new_review_seller');
    }
}

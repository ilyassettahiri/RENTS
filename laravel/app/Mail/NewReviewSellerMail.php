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
        $rating = $this->review->rating ?? 5;
        $listingTitle = $this->review->listing->title ?? 'your listing';

        return $this->subject("⭐ New {$rating}-Star Review for \"{$listingTitle}\" - Rents.ma")
                    ->view('emails.new_review_seller');
    }
}

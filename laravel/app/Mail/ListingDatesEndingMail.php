<?php

namespace App\Mail;

use App\Models\Onlinestore;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

/**
 * To a company whose listings' booking dates end soon (listings:remind-dates): each listing with
 * its last bookable day and a link to edit it in the partner space.
 */
class ListingDatesEndingMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /** @param array<int, array{id: int, title: ?string, enddate: string, days_left: int}> $listings soonest first */
    public function __construct(public Onlinestore $store, public array $listings, public string $lang = 'fr')
    {
    }

    public function build()
    {
        $fr = $this->lang === 'fr';
        $date = Carbon::parse($this->listings[0]['enddate'])->locale($fr ? 'fr' : 'en')->translatedFormat('j F');
        $one = count($this->listings) === 1;
        $subject = $fr
            ? ($one ? "Prolongez les dates de réservation de votre annonce avant le {$date}" : "Prolongez les dates de réservation de vos annonces avant le {$date}")
            : ($one ? "Extend your listing's booking dates before {$date}" : "Extend your listings' booking dates before {$date}");

        return $this->subject($subject)->view('emails.listing-dates-ending');
    }
}

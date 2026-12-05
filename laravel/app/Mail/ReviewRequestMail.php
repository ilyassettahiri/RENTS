<?php

namespace App\Mail;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

/**
 * Sent to the customer once, when the seller marks the booking completed: thanks them and links
 * to a one-tap review page for the booking (App\Support\ReviewInvite; was the listing's form). Customers could only leave a review if they found the listing
 * page themselves (or the seller sent the WhatsApp "Thank you" message).
 */
class ReviewRequestMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Reservation $reservation;
    public string $lang;
    public string $reviewUrl;

    public function __construct(Reservation $reservation)
    {
        $this->reservation = $reservation;
        $this->lang = self::languageForReservation($reservation);
        // One-tap link: a review page for this booking that needs no sign-in (guests' accounts have a
        // password they never saw, so the listing page's sign-in-first form got no reviews)
        $this->reviewUrl = \App\Support\ReviewInvite::url($reservation, $this->lang);
    }

    // French for Moroccan, French, Belgian... customers; English otherwise (same rule as the
    // dashboard's WhatsApp messages)
    // Language of a customer's booking emails: the site language they booked in (fr / en, saved
    // since 2026-12-06), else the nationality rule below for older bookings.
    public static function languageForReservation(Reservation $reservation): string
    {
        $locale = strtolower(trim((string) ($reservation->locale ?? '')));

        return in_array($locale, ['fr', 'en'], true) ? $locale : self::languageFor($reservation->nationality);
    }

    public static function languageFor(?string $nationality): string
    {
        return preg_match('/^(ma|fr|be|lu|mc|sn|ci|tn|dz|morocc|maroc|france|belg)/i', trim((string) $nationality)) ? 'fr' : 'en';
    }

    // Public page of the listing, same addresses as the site (src/utils/listing-seo.js listingPath):
    //   rentals:                      /{lang}/{city}/{category}/{url}
    //   services, activities, tours:  /{lang}/{category}/{city}/{url}
    // Services were sent to /{lang}/{city}/{url}, which does not exist (404), so their guests could
    // not leave a review. Excursions and jobs have no page: the home page, as before.
    public static function reviewUrl(Reservation $reservation, string $lang): string
    {
        $listing = $reservation->listing;
        $city = $listing ? strtolower(preg_replace('/\s+/', '-', trim((string) $listing->city))) : '';
        if (!$listing || !$listing->url || $city === '' || in_array($listing->category, ['excursions', 'jobs'], true)) {
            return "https://rents.ma/{$lang}";
        }
        $path = in_array($listing->category, ['services', 'activities', 'tours'], true)
            ? "{$lang}/{$listing->category}/{$city}/{$listing->url}"
            : "{$lang}/{$city}/{$listing->category}/{$listing->url}";

        return "https://rents.ma/{$path}#write-review";
    }

    public function build()
    {
        $title = $this->reservation->listing->title ?? 'rents.ma';
        // Activities, tours, excursions, services: a booking, not a rental
        $onSite = \App\Support\BookingKind::onSite(optional($this->reservation->listing)->category);
        $subject = $this->lang === 'fr'
            ? ($onSite ? "Comment s'est passée votre réservation ? ({$title})" : "Comment s'est passée votre location ? ({$title})")
            : ($onSite ? "How was your booking? ({$title})" : "How was your rental? ({$title})");

        return $this->subject($subject)->view('emails.review_request');
    }
}

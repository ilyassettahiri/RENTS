<?php

namespace App\Support;

use App\Models\Listing;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

/**
 * A listing's booking dates (startdate / enddate, "Availability" in the partner space; one year
 * from creation by default). After the end date nobody can book it (rents.ma's calendar and the
 * checkout refuse later dates), but it stayed in search and nobody was told. Used by
 * listings:remind-dates (emails to the company) and the admin's daily summary.
 */
class ListingDates
{
    /** Online listings whose booking dates end within $days days (0 = ends today), soonest first. */
    public static function endingWithin(int $days): Collection
    {
        $today = now()->startOfDay();

        return Listing::query()
            ->whereIn('status', Listing::PUBLIC_STATUSES)
            ->whereNotNull('enddate')
            ->whereDate('enddate', '>=', $today->toDateString())
            ->whereDate('enddate', '<=', $today->copy()->addDays($days)->toDateString())
            ->orderBy('enddate')
            ->get()
            // same rule as the site: not paused or suspended, store approved and paid
            ->filter(fn (Listing $listing) => $listing->isPubliclyVisible())
            ->values();
    }

    /** Whole days from today to the listing's last bookable day (0 = today). */
    public static function daysLeft(Listing $listing): int
    {
        return (int) round(now()->startOfDay()->diffInDays(Carbon::parse($listing->enddate)->startOfDay(), false));
    }
}

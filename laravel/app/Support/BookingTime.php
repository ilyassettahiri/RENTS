<?php

namespace App\Support;

use Carbon\Carbon;

/**
 * Booking dates for emails, in Morocco time.
 *
 * Bookings made on rents.ma only have dates (customers pick days, not hours), so they are stored
 * at midnight UTC. Shown with a time, that became a made-up "01:00" pickup in the emails. Those
 * show the date only; bookings created in the dashboard keep their real time.
 */
class BookingTime
{
    public static function format($value, string $dateFormat = 'M d, Y', string $timeFormat = ' · H:i', ?string $locale = null): string
    {
        if (empty($value)) {
            return '—';
        }
        $utc = Carbon::parse($value, 'UTC');
        $local = $utc->copy()->setTimezone('Africa/Casablanca');
        if ($locale) {
            // month names in the customer's language ("22 août 2026")
            $local->locale($locale);
            $hasTime = $utc->format('H:i:s') !== '00:00:00';
            return $local->translatedFormat($dateFormat) . ($hasTime ? $local->format($timeFormat) : '');
        }
        $hasTime = $utc->format('H:i:s') !== '00:00:00';

        return $local->format($dateFormat) . ($hasTime ? $local->format($timeFormat) : '');
    }
}

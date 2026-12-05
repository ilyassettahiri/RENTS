<?php

namespace App\Support;

/**
 * Rentals start with a pickup (or a delivery); activities, tours and services start on site at a
 * time, at a meeting point. Emails said "pickup" for a balloon flight or a sandboarding trip.
 * Same categories as the website (startsOnSite in next/src/utils/price-display.js).
 */
class BookingKind
{
    public const ON_SITE_CATEGORIES = ['activities', 'tours', 'excursions', 'services'];

    public static function onSite(?string $category): bool
    {
        return in_array(strtolower(trim((string) $category)), self::ON_SITE_CATEGORIES, true);
    }
}

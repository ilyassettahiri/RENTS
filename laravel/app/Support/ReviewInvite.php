<?php

namespace App\Support;

use App\Models\Reservation;

/**
 * One-tap review link, sent in the "How was your rental?" email. Most travellers book without an
 * account: one is created for them with a random password they never see, so a review form that
 * asked them to sign in got no reviews (70 completed bookings, 0 reviews). The link carries the
 * booking id, an expiry and a signature made with the app key: it opens a review page on rents.ma
 * for that booking only, without signing in, and can't be guessed or changed to another booking.
 */
class ReviewInvite
{
    public const DAYS = 60;

    public static function signature(int $reservationId, int $expires): string
    {
        return hash_hmac('sha256', "review-invite|{$reservationId}|{$expires}", (string) config('app.key'));
    }

    public static function valid($reservationId, $expires, $signature): bool
    {
        if (!ctype_digit((string) $reservationId) || !ctype_digit((string) $expires) || !is_string($signature)) {
            return false;
        }
        if ((int) $expires < time()) {
            return false;
        }

        return hash_equals(self::signature((int) $reservationId, (int) $expires), $signature);
    }

    /** https://rents.ma/{lang}/review/{id}?exp=…&sig=… */
    public static function url(Reservation $reservation, string $lang = 'en'): string
    {
        $expires = now()->addDays(self::DAYS)->timestamp;
        $lang = $lang === 'fr' ? 'fr' : 'en';

        return "https://rents.ma/{$lang}/review/{$reservation->id}?" . http_build_query([
            'exp' => $expires,
            'sig' => self::signature((int) $reservation->id, $expires),
        ]);
    }
}

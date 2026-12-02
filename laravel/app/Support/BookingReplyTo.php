<?php

namespace App\Support;

use App\Models\Onlinestore;
use App\Models\Reservation;

/**
 * Reply-to addresses for booking emails (2026-12-02). Emails are sent from contact@rents.ma;
 * without a reply-to, a traveller replying to their confirmation ("can you deliver to my hotel?")
 * reached the rents.ma team instead of the company, and a company replying to a new booking did
 * not reach its customer. The sender stays contact@rents.ma (deliverability unchanged).
 * Returns [email, name], or null when there is no valid address (the reply then goes to rents.ma).
 */
class BookingReplyTo
{
    /** For emails to the traveller: the company of the booking (store email, else the owner's). */
    public static function company(Reservation $reservation): ?array
    {
        $store = $reservation->onlinestore_id
            ? Onlinestore::withoutGlobalScopes()->find($reservation->onlinestore_id)
            : null;
        $owner = $reservation->seller;

        $email = self::valid($store?->email) ?? self::valid($owner?->email);
        if (!$email) {
            return null;
        }

        return [$email, $store?->name ?: ($owner?->name ?: 'RENTS.ma')];
    }

    /** For emails to the company: the traveller who booked. */
    public static function traveller(Reservation $reservation): ?array
    {
        $email = self::valid($reservation->email) ?? self::valid(optional($reservation->user)->email);
        if (!$email) {
            return null;
        }

        $name = PersonName::display($reservation->name ?: trim("{$reservation->first_name} {$reservation->last_name}"));

        return [$email, $name ?: null];
    }

    private static function valid(?string $email): ?string
    {
        $email = trim((string) $email);

        return $email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : null;
    }
}

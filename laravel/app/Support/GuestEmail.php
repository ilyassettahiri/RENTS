<?php

namespace App\Support;

/**
 * Customers booked from the dashboard without an email (walk-ins, WhatsApp).
 *
 * Every booking needs a user account, and accounts are keyed by a unique email, so these
 * customers get an internal placeholder address built from their phone number, e.g.
 * p212612345678@no-email.rents.ma. One customer = one account, found again by phone next time.
 * Nothing is ever sent to these addresses (see AppServiceProvider: MessageSending), and they are
 * not shown as the customer's email (reservations / customers keep email empty).
 */
class GuestEmail
{
    public const DOMAIN = 'no-email.rents.ma';

    public static function forPhone(string $phone): string
    {
        $digits = preg_replace('/\D/', '', $phone);

        return 'p' . $digits . '@' . self::DOMAIN;
    }

    public static function isPlaceholder(?string $email): bool
    {
        return $email !== null && str_ends_with(strtolower(trim($email)), '@' . self::DOMAIN);
    }
}

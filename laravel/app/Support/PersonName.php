<?php

namespace App\Support;

/**
 * A customer's name as shown in emails to companies (2026-12-02). Customers often type their
 * name all in lowercase or all in capitals at checkout ("ilyass ettahiri", "ANNA KELLER"):
 * such names become "Ilyass Ettahiri" / "Anna Keller". A name with mixed case ("McDonald",
 * "van der Berg") is left exactly as typed.
 */
class PersonName
{
    public static function display(?string $name): ?string
    {
        if ($name === null) {
            return null;
        }
        $name = trim(preg_replace('/\s+/u', ' ', $name));
        if ($name === '' || !preg_match('/\p{L}/u', $name)) {
            return $name;
        }
        $lower = mb_strtolower($name, 'UTF-8');
        $upper = mb_strtoupper($name, 'UTF-8');
        if ($name !== $lower && $name !== $upper) {
            return $name;
        }

        // Title case, also after a hyphen or an apostrophe ("jean-pierre", "o'neil")
        return preg_replace_callback(
            "/(^|[\\s\\-'’])(\\p{L})/u",
            fn ($m) => $m[1] . mb_strtoupper($m[2], 'UTF-8'),
            $lower
        );
    }
}

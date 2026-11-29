<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Partner terms acceptance (config/partners.php). Off while no version is set. */
class PartnerTerms
{
    public static function version(): ?string
    {
        $v = trim((string) config('partners.terms_version'));
        return $v === '' ? null : $v;
    }

    /** When did this account accept the current version (null: not accepted, or acceptance off). */
    public static function acceptedAt(?User $user): ?string
    {
        $v = self::version();
        if (!$user || !$v) {
            return null;
        }
        $at = DB::table('terms_acceptances')->where('user_id', $user->id)->where('document', 'partner_terms')->where('version', $v)->value('accepted_at');
        return $at ? \Illuminate\Support\Carbon::parse($at)->toIso8601String() : null;
    }

    /** True when acceptance is on and this account hasn't accepted the current version. */
    public static function needsAcceptance(?User $user): bool
    {
        return (bool) self::version() && $user && !self::acceptedAt($user);
    }
}

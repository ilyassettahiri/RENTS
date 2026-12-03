<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

/**
 * Language of the API's own messages (validation errors, sign-in and password-reset messages),
 * 2026-12-06: the site and the seller portal send the visitor's language in "X-Locale" ("fr" /
 * "en"). Without it the API answers in English, as before. The browser's Accept-Language is not
 * used: someone on rents.ma/en with a French browser chose English.
 *
 * Emails are not affected: they pick their own language (booking language, account language).
 */
class SetRequestLocale
{
    public const SUPPORTED = ['en', 'fr'];

    public function handle(Request $request, Closure $next)
    {
        $locale = strtolower(substr(trim((string) $request->header('X-Locale')), 0, 2));

        // Always set it, so one request's language never carries over to the next. The default is
        // fallback_locale ("en"): App::setLocale() also rewrites config('app.locale'), so that one
        // would hold the previous request's language in a long-running process.
        App::setLocale(in_array($locale, self::SUPPORTED, true) ? $locale : config('app.fallback_locale', 'en'));

        return $next($request);
    }
}

<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Console Routes & Scheduled Tasks
|--------------------------------------------------------------------------
*/

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/**
 * Automate Reservation Status Lifecycle:
 * - Moves 'upcoming' -> 'active' (Start date reached)
 * - Moves 'active' -> 'ending_today' (End date is today)
 * - Moves 'ending_today' -> 'completed' (End date passed)
 */
Schedule::command('reservations:process-statuses')
    ->hourly()
    ->withoutOverlapping()
    ->runInBackground()
    ->appendOutputTo(storage_path('logs/reservation-statuses.log'));


Schedule::command('reservations:send-pickup-reminders')->dailyAt('08:00');

// Delete login tokens that expired more than a day ago (logins expire after 30 days, see
// 'expiration' in config/sanctum.php; before, every login stayed valid forever).
Schedule::command('sanctum:prune-expired --hours=24')->dailyAt('03:30');

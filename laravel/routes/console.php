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

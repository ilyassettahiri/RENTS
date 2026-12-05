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

// Phase 3B: subscription reminders (7 days / 1 day before), overdue and "listings hidden" emails,
// each sent once (see App\Console\Commands\CheckSubscriptions).
Schedule::command('subscriptions:check')->dailyAt('09:00')->withoutOverlapping()
    ->appendOutputTo(storage_path('logs/subscriptions.log'));

// Delete login tokens that expired more than a day ago (logins expire after 30 days, see
// 'expiration' in config/sanctum.php; before, every login stayed valid forever).
Schedule::command('sanctum:prune-expired --hours=24')->dailyAt('03:30');

// Activity history (admin.rents.ma > Activity): keep 12 months
Schedule::command('activity:prune')->dailyAt('03:45');

// Morning summary email to the rents.ma team (switch in admin.rents.ma > Settings)
Schedule::command('admin:daily-summary')->dailyAt('08:30')->withoutOverlapping();

// Reminders to companies that haven't finished their verification (switch in admin Settings)
Schedule::command('verification:remind')->dailyAt('10:00')->withoutOverlapping();

// Companies are told 14 and 3 days before a listing's booking dates end: nobody can book it after
// (see App\Console\Commands\RemindListingDates)
Schedule::command('listings:remind-dates')->dailyAt('09:30')->withoutOverlapping();

// Copy of last night's database backup (made at 03:30 by /usr/local/bin/rents-db-backup.sh, root's
// crontab) to the private R2 bucket, off the server; keeps 30 days. See config/backup.php.
// (the overlap lock expires after an hour, so a run that crashed can't block the next night's)
Schedule::command('backup:offsite')->dailyAt('04:15')->withoutOverlapping(60)
    ->appendOutputTo(storage_path('logs/backup-offsite.log'));

// Copy of new photos, company documents and receipts to the same private bucket (copies of deleted
// files kept 30 days, see App\Support\FileBackup). The first run copies everything, so it runs in
// the background and its lock lasts 12 hours.
Schedule::command('backup:files')->dailyAt('04:45')->withoutOverlapping(720)->runInBackground()
    ->appendOutputTo(storage_path('logs/backup-files.log'));

// Heartbeats for the uptime check (GET /api/v2/health, App\Support\Heartbeat): the scheduler touches
// one file itself and sends a tiny job that the queue worker runs to touch the other. A heartbeat
// older than 15 minutes means the cron or the queue worker has stopped.
Schedule::call(fn () => \App\Support\Heartbeat::beat(\App\Support\Heartbeat::SCHEDULER))
    ->everyFiveMinutes()->name('heartbeat:scheduler');
Schedule::job(new \App\Jobs\QueueHeartbeat())->everyFiveMinutes()->name('heartbeat:queue');

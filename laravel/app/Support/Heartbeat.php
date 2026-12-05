<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;

/**
 * Heartbeats for the uptime check (GET /api/v2/health, App\Http\Controllers\Api\V2\HealthController).
 * Every 5 minutes the scheduler touches one file itself and sends a tiny queued job that touches
 * the other (routes/console.php, App\Jobs\QueueHeartbeat). A file older than 15 minutes means the
 * cron/scheduler or the queue worker has stopped: booking emails and reminders no longer go out.
 * Files rather than the cache, because every deploy empties the cache (php artisan optimize:clear).
 */
class Heartbeat
{
    public const SCHEDULER = 'scheduler';
    public const QUEUE = 'queue';
    public const STALE_AFTER_MINUTES = 15;

    /** Folder of the heartbeat files (storage/framework); tests point it elsewhere. */
    public static ?string $dir = null;

    public static function path(string $name): string
    {
        return rtrim(self::$dir ?? storage_path('framework'), '/') . "/heartbeat-{$name}";
    }

    public static function beat(string $name): void
    {
        $path = self::path($name);
        if (!@touch($path)) {
            // e.g. the file was created by root: the uptime check reports it, the log says why
            Log::warning("Heartbeat {$name}: cannot write {$path}");
        }
    }

    /** Seconds since the last beat; null when there has never been one. */
    public static function age(string $name): ?int
    {
        $path = self::path($name);
        clearstatcache(true, $path);
        $at = @filemtime($path);

        return $at === false ? null : max(0, time() - $at);
    }

    public static function fresh(string $name): bool
    {
        $age = self::age($name);

        return $age !== null && $age <= self::STALE_AFTER_MINUTES * 60;
    }
}

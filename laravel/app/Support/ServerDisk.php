<?php

namespace App\Support;

/**
 * Free space on the server's disk and the size of Laravel's log folder, for the morning summary
 * (App\Console\Commands\AdminDailySummary). Under 15% free, the email says so in its subject:
 * a full disk stops the database, the nightly backups and file uploads.
 */
class ServerDisk
{
    public const LOW_PERCENT = 15;

    /** Tests: fn () => [free bytes, total bytes] instead of the real disk. */
    public static $sizesUsing = null;

    public static function status(): array
    {
        [$free, $total] = self::$sizesUsing
            ? (self::$sizesUsing)()
            : [@disk_free_space(base_path()), @disk_total_space(base_path())];
        // false when the disk can't be read
        $free = is_numeric($free) ? (int) $free : null;
        $total = is_numeric($total) && $total > 0 ? (int) $total : null;
        $percent = $free !== null && $total ? (int) floor($free / $total * 100) : null;

        $logs = 0;
        foreach (glob(storage_path('logs/*')) ?: [] as $file) {
            if (is_file($file)) {
                $logs += (int) @filesize($file);
            }
        }

        return [
            'free' => $free,
            'total' => $total,
            'free_percent' => $percent,
            'logs' => $logs,
            'low' => $percent !== null && $percent < self::LOW_PERCENT,
        ];
    }
}

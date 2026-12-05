<?php

namespace App\Console\Commands;

use App\Support\Activity;
use App\Support\FileBackup;
use App\Support\OffsiteBackup;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

/**
 * Copies new photos, company documents and receipts to the private backups bucket (see
 * App\Support\FileBackup). Copies of deleted files are kept 30 days. Scheduled at 04:45
 * (routes/console.php). Run it by hand as the scheduler's user, so the permissions are the same:
 *   sudo -u www-data php artisan backup:files
 */
class BackupFiles extends Command
{
    protected $signature = 'backup:files
        {--dry-run : say what would be copied and moved, change nothing}
        {--accept-deletions : move the copies aside even when more than half of the originals are gone}';

    protected $description = 'Copy new photos and documents to the private backups bucket (copies of deleted files are kept 30 days)';

    public function handle(): int
    {
        if (!FileBackup::configured()) {
            $this->warn('Off-server backups are not set up: add BACKUP_R2_ACCESS_KEY_ID, BACKUP_R2_SECRET_ACCESS_KEY and BACKUP_R2_BUCKET to .env (see config/backup.php).');
            return self::SUCCESS;
        }
        $dryRun = (bool) $this->option('dry-run');

        try {
            $r = FileBackup::run($dryRun, (bool) $this->option('accept-deletions'));
        } catch (\Throwable $e) {
            return $this->problem(mb_strimwidth($e->getMessage(), 0, 300, '…'), $dryRun);
        }

        $size = OffsiteBackup::humanSize($r['bytes']);
        $done = "{$r['copied']} new or changed file(s) ({$size}) of {$r['files']}, {$r['moved']} copy(ies) of deleted files moved aside, {$r['purged']} day(s) of old copies removed";
        if ($dryRun) {
            $this->line("Would copy: {$done}." . ($r['blocked'] ? ' ' . $this->blockedText($r['blocked']) : ''));
            return self::SUCCESS;
        }
        if ($r['failed'] || $r['blocked']) {
            $why = trim(($r['failed'] ? "{$r['failed']} file(s) could not be copied: " . implode('; ', $r['errors']) . '. ' : '')
                . ($r['blocked'] ? $this->blockedText($r['blocked']) : ''));
            return $this->problem(mb_strimwidth($why, 0, 300, '…'), false, $r);
        }

        Activity::log(FileBackup::COPIED, [
            'subject_type' => 'backup',
            'details' => ['files' => $r['files'], 'copied' => $r['copied'], 'bytes' => $r['bytes'], 'moved' => $r['moved'], 'purged' => $r['purged']],
        ]);
        $this->info("Copied {$done}.");

        return self::SUCCESS;
    }

    private function blockedText(array $folders): string
    {
        return 'More than half of the ' . implode(' and ', $folders) . ' originals are gone, so their copies were kept: check the bucket, then run backup:files --accept-deletions if the deletion was wanted.';
    }

    private function problem(string $message, bool $dryRun, array $r = []): int
    {
        $this->error("Not fully copied: {$message}");
        if (!$dryRun) {
            Activity::log(FileBackup::FAILED, [
                'subject_type' => 'backup',
                'details' => ['message' => $message] + array_intersect_key($r, array_flip(['files', 'copied', 'failed', 'moved'])),
            ]);
            Log::warning("File backup failed: {$message}");
        }

        return self::FAILURE;
    }
}

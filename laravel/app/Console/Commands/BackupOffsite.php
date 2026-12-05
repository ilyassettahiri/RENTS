<?php

namespace App\Console\Commands;

use App\Support\Activity;
use App\Support\BackupProblem;
use App\Support\OffsiteBackup;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

/**
 * Copies last night's database backup off the server, to the private R2 bucket (see
 * config/backup.php and App\Support\OffsiteBackup), and deletes copies older than 30 days
 * (always keeping the last 10). Scheduled at 04:15, after the 03:30 backup (routes/console.php).
 * Run it by hand as the scheduler's user, so the permissions are the same:
 *   sudo -u www-data php artisan backup:offsite
 */
class BackupOffsite extends Command
{
    protected $signature = 'backup:offsite {--dry-run : say what would be copied and deleted, change nothing}';

    protected $description = 'Copy the newest database backup to the private R2 bucket, off the server';

    public function handle(): int
    {
        if (!OffsiteBackup::configured()) {
            $this->warn('Off-server backups are not set up: add BACKUP_R2_ACCESS_KEY_ID, BACKUP_R2_SECRET_ACCESS_KEY and BACKUP_R2_BUCKET to .env (see config/backup.php).');
            return self::SUCCESS;
        }
        $dryRun = (bool) $this->option('dry-run');

        try {
            $r = OffsiteBackup::run($dryRun);
        } catch (BackupProblem $e) {
            return $this->problem($e->reason, $e->getMessage(), $dryRun);
        } catch (\Throwable $e) {
            $detail = $e->getMessage() . ($e->getPrevious() ? ' (' . $e->getPrevious()->getMessage() . ')' : '');
            return $this->problem('upload_failed', $detail, $dryRun);
        }

        $size = OffsiteBackup::humanSize($r['size']);
        if ($dryRun) {
            $this->line($r['copied'] ? "Would copy {$r['file']} ({$size})." : "{$r['file']} is already in the bucket.");
            $this->line('Would delete ' . count($r['deleted']) . ' old cop' . (count($r['deleted']) === 1 ? 'y' : 'ies')
                . ($r['deleted'] ? ' (' . implode(', ', $r['deleted']) . ')' : '') . '; ' . ($r['copies'] ?? '?') . ' would be kept.');
            return self::SUCCESS;
        }
        if (!$r['copied']) {
            $this->info("{$r['file']} is already in the bucket: nothing to copy.");
            return self::SUCCESS;
        }

        Activity::log(OffsiteBackup::COPIED, [
            'subject_type' => 'backup',
            'details' => ['file' => $r['file'], 'size' => $r['size'], 'copies' => $r['copies'], 'deleted' => count($r['deleted'])]
                + ($r['delete_failed'] ? ['delete_failed' => $r['delete_failed']] : []),
        ]);
        $this->info("Copied {$r['file']} ({$size}) off the server. "
            . ($r['copies'] !== null ? $r['copies'] . ($r['copies'] === 1 ? ' copy' : ' copies') . ' in the bucket, ' : '')
            . count($r['deleted']) . ' old one(s) deleted' . ($r['delete_failed'] ? ", {$r['delete_failed']} could not be deleted (tried again tomorrow)" : '') . '.');

        return self::SUCCESS;
    }

    private function problem(string $reason, string $message, bool $dryRun): int
    {
        $message = mb_strimwidth($message, 0, 300, '…');
        $this->error("Not copied: {$message}");
        if (!$dryRun) {
            Activity::log(OffsiteBackup::FAILED, ['subject_type' => 'backup', 'details' => ['reason' => $reason, 'message' => $message]]);
            Log::warning("Off-server backup failed ({$reason}): {$message}");
        }

        return self::FAILURE;
    }
}

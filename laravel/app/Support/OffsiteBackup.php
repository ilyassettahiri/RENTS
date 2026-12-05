<?php

namespace App\Support;

use App\Models\ActivityLog;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * Off-server copies of the nightly database backups (config/backup.php, command backup:offsite).
 *
 * The server dumps the database every night into config('backup.local_dir'). This copies the
 * newest dump to the private R2 bucket (disk "backups"), after checking that it is recent and
 * complete. It keeps 30 days of copies there, never fewer than 10, and tells the morning summary
 * when the last copy left the server. Each copy and each failure is recorded in the activity
 * history as backup.offsite_copied or backup.offsite_failed.
 */
class OffsiteBackup
{
    public const COPIED = 'backup.offsite_copied';
    public const FAILED = 'backup.offsite_failed';

    /** Smallest believable backup: a dump that failed at once compresses to a few dozen bytes */
    public const MIN_BYTES = 1024;

    /** A copy younger than this is last night's: copies are made at 04:15, the summary goes out at 08:30 */
    public const FRESH_HOURS = 26;

    /** A dump older than this that is already in the bucket means last night's dump is missing */
    public const LAST_NIGHT_HOURS = 20;

    /** What went wrong, for the morning summary: [English, French] */
    public const REASONS = [
        'not_readable' => ["The server's backups can't be read (folder or file permissions).", 'Les sauvegardes du serveur ne peuvent pas être lues (droits du dossier ou du fichier).'],
        'no_backup' => ['No backup file was found on the server.', 'Aucun fichier de sauvegarde trouvé sur le serveur.'],
        'too_old' => ['The nightly backup on the server has stopped.', "La sauvegarde de nuit du serveur s'est arrêtée."],
        'not_new' => ['No new backup was made on the server last night.', "Aucune nouvelle sauvegarde n'a été faite sur le serveur cette nuit."],
        'bad_file' => ['The newest backup on the server is damaged or incomplete.', 'La dernière sauvegarde du serveur est endommagée ou incomplète.'],
        'upload_failed' => ['The copy to the R2 storage failed.', 'La copie vers le stockage R2 a échoué.'],
    ];

    /** File names written by rents-db-backup.sh: rents-2026-12-05-0330.sql.gz */
    private const NAME = '/^rents-(\d{4}-\d{2}-\d{2})-(\d{4})\.sql\.gz$/';

    /** Whether the BACKUP_R2_* settings are in .env */
    public static function configured(): bool
    {
        $disk = (array) config('filesystems.disks.backups', []);

        return filled($disk['key'] ?? null) && filled($disk['secret'] ?? null) && filled($disk['bucket'] ?? null) && filled($disk['endpoint'] ?? null);
    }

    /**
     * Copies the newest backup to the bucket unless it is already there, then deletes old copies.
     * Throws BackupProblem when there is nothing good to copy.
     *
     * @return array{file: string, size: int, copied: bool, copies: ?int, deleted: string[], delete_failed: int}
     */
    public static function run(bool $dryRun = false): array
    {
        $local = self::newestLocal();
        $disk = Storage::disk('backups');
        $remote = self::remoteDir() . '/' . $local['name'];

        $already = $disk->exists($remote) && (int) $disk->size($remote) === $local['size'];
        if ($already && $local['made_at']->lt(now()->subHours(self::LAST_NIGHT_HOURS))) {
            throw new BackupProblem('not_new', "No new backup was made on the server last night: the newest one, {$local['name']} ({$local['made_at']->format('Y-m-d H:i')} UTC), is already in the bucket.");
        }

        if (!$already && !$dryRun) {
            $stream = fopen($local['path'], 'rb');
            try {
                $disk->writeStream($remote, $stream);
            } finally {
                if (is_resource($stream)) {
                    fclose($stream);
                }
            }
            $copied = (int) $disk->size($remote);
            if ($copied !== $local['size']) {
                throw new BackupProblem('upload_failed', "The copy of {$local['name']} in the bucket has {$copied} bytes instead of {$local['size']}.");
            }
        }

        try {
            $pruned = self::prune($dryRun, $already ? null : $local['name']);
        } catch (\Throwable $e) {
            // the copy is made: old copies are simply left for the next night
            $pruned = ['kept' => null, 'deleted' => [], 'failed' => 1];
        }

        return [
            'file' => $local['name'],
            'size' => $local['size'],
            'copied' => !$already,
            'copies' => $pruned['kept'],
            'deleted' => $pruned['deleted'],
            'delete_failed' => $pruned['failed'],
        ];
    }

    /**
     * The newest backup on the server, if it can be copied: readable, made in the last
     * config('backup.max_age_hours') hours, and complete.
     *
     * @return array{path: string, name: string, size: int, made_at: Carbon}
     */
    public static function newestLocal(): array
    {
        $dir = rtrim((string) config('backup.local_dir'), '/');
        $user = self::processUser();
        if (!is_dir($dir) || !is_readable($dir)) {
            throw new BackupProblem('not_readable', "The backup folder {$dir} doesn't exist or can't be read by {$user}.");
        }

        $files = array_values(array_filter(
            glob($dir . '/' . config('backup.pattern', 'rents-*.sql.gz')) ?: [],
            fn ($f) => is_file($f) && preg_match(self::NAME, basename($f))
        ));
        if (!$files) {
            throw new BackupProblem('no_backup', "No backup file (rents-YYYY-MM-DD-HHMM.sql.gz) in {$dir}.");
        }
        sort($files); // the names hold the date and time: the last one is the newest
        $path = end($files);
        $name = basename($path);

        if (!is_readable($path)) {
            throw new BackupProblem('not_readable', "{$name} can't be read by {$user} (file permissions).");
        }
        clearstatcache(true, $path);
        $size = (int) filesize($path);
        $madeAt = Carbon::createFromTimestamp((int) filemtime($path));

        $maxHours = (int) config('backup.max_age_hours', 26);
        $age = (int) floor(abs(now()->getTimestamp() - $madeAt->getTimestamp()) / 3600);
        if ($madeAt->lt(now()->subHours($maxHours))) {
            throw new BackupProblem('too_old', "The newest backup on the server, {$name}, is {$age} hours old: the nightly backup has stopped.");
        }
        if ($size < self::MIN_BYTES) {
            throw new BackupProblem('bad_file', "{$name} is only {$size} bytes: the backup failed.");
        }
        self::checkComplete($path, $name);

        return ['path' => $path, 'name' => $name, 'size' => $size, 'made_at' => $madeAt];
    }

    /**
     * The whole file must decompress with a correct checksum, and a dump that starts with
     * mysqldump's header must end with its "-- Dump completed" line. A dump stopped by an error
     * still leaves a valid gzip file behind, but without that last line.
     */
    private static function checkComplete(string $path, string $name): void
    {
        $in = @fopen($path, 'rb');
        if (!$in) {
            throw new BackupProblem('not_readable', "{$name} can't be opened.");
        }
        $head = '';
        $tail = '';
        try {
            $ctx = inflate_init(ZLIB_ENCODING_GZIP);
            while (!feof($in)) {
                $chunk = fread($in, 1 << 20);
                if ($chunk === false) {
                    throw new BackupProblem('bad_file', "{$name} can't be read to the end.");
                }
                $out = inflate_add($ctx, $chunk, ZLIB_SYNC_FLUSH);
                if ($out === false) {
                    throw new BackupProblem('bad_file', "{$name} is damaged: it can't be decompressed.");
                }
                if (strlen($head) < 64) {
                    $head .= substr($out, 0, 64 - strlen($head));
                }
                $tail = substr($tail . $out, -512);
                if (inflate_get_status($ctx) === ZLIB_STREAM_END) {
                    break;
                }
            }
            if (inflate_get_status($ctx) !== ZLIB_STREAM_END) {
                throw new BackupProblem('bad_file', "{$name} is cut short: the file ends before the end of the compressed data.");
            }
        } catch (BackupProblem $e) {
            throw $e;
        } catch (\Throwable $e) {
            throw new BackupProblem('bad_file', "{$name} is damaged: " . $e->getMessage());
        } finally {
            fclose($in);
        }

        if (preg_match('/^-- (MySQL|MariaDB) dump/', $head) && !str_contains($tail, '-- Dump completed')) {
            throw new BackupProblem('bad_file', "{$name} is incomplete: the dump stopped before the end (no \"-- Dump completed\" line).");
        }
    }

    /**
     * Deletes copies older than config('backup.keep_days'), always keeping the newest
     * config('backup.keep_min'). Only files named like the backups are ever touched.
     * $adding: a copy about to be made (dry run), counted as if it were there.
     *
     * @return array{kept: int, deleted: string[], failed: int}
     */
    public static function prune(bool $dryRun = false, ?string $adding = null): array
    {
        $disk = Storage::disk('backups');
        $dir = self::remoteDir();
        $names = collect($disk->files($dir))->map(fn ($p) => basename($p));
        if ($dryRun && $adding) {
            $names->push($adding);
        }
        $names = $names->filter(fn ($n) => preg_match(self::NAME, $n))->unique()->sortDesc()->values();

        $keepMin = max(1, (int) config('backup.keep_min', 10));
        $cutoff = now()->subDays(max(1, (int) config('backup.keep_days', 30)))->startOfDay();
        $old = $names->slice($keepMin)->filter(function ($n) use ($cutoff) {
            preg_match(self::NAME, $n, $m);

            return Carbon::createFromFormat('!Y-m-d', $m[1])->lt($cutoff);
        })->values();

        $deleted = [];
        $failed = 0;
        foreach ($old as $n) {
            if ($dryRun) {
                $deleted[] = $n;
                continue;
            }
            try {
                $disk->delete($dir . '/' . $n);
                $deleted[] = $n;
            } catch (\Throwable $e) {
                // kept for the next night; the copy itself worked
                $failed++;
            }
        }

        return ['kept' => $names->count() - count($deleted), 'deleted' => $deleted, 'failed' => $failed];
    }

    /**
     * For the morning summary: when the last copy left the server.
     *   status: ok (a copy in the last 26 hours) | missing | not_configured
     */
    public static function status(): array
    {
        if (!self::configured()) {
            return ['status' => 'not_configured'];
        }
        $last = ActivityLog::query()->where('action', self::COPIED)->orderByDesc('created_at')->orderByDesc('id')->first();
        $fresh = $last && $last->created_at->gte(now()->subHours(self::FRESH_HOURS));
        $failure = $fresh ? null : ActivityLog::query()->where('action', self::FAILED)
            ->when($last, fn ($q) => $q->where('created_at', '>=', $last->created_at))
            ->orderByDesc('created_at')->orderByDesc('id')->first();

        return [
            'status' => $fresh ? 'ok' : 'missing',
            'last_copy_at' => $last?->created_at?->format('Y-m-d H:i'), // UTC
            'file' => $last->details['file'] ?? null,
            'size' => $last->details['size'] ?? null,
            'copies' => $last->details['copies'] ?? null,
            'reason' => $failure->details['reason'] ?? null,
            'message' => $failure->details['message'] ?? null,
        ];
    }

    /** "156 KB" / "156 Ko" */
    public static function humanSize(?int $bytes, bool $fr = false): string
    {
        $bytes = max(0, (int) $bytes);
        if ($bytes >= 1024 * 1024 * 1024) {
            return number_format($bytes / 1024 ** 3, 1, $fr ? ',' : '.', '') . ($fr ? ' Go' : ' GB');
        }
        if ($bytes >= 1024 * 1024) {
            return number_format($bytes / 1024 ** 2, 1, $fr ? ',' : '.', '') . ($fr ? ' Mo' : ' MB');
        }

        return max(1, (int) round($bytes / 1024)) . ($fr ? ' Ko' : ' KB');
    }

    private static function remoteDir(): string
    {
        return trim((string) config('backup.remote_dir', 'rents-db'), '/');
    }

    /** The system user running this (www-data for the scheduler), for error messages */
    private static function processUser(): string
    {
        if (function_exists('posix_geteuid') && function_exists('posix_getpwuid')) {
            return (string) (posix_getpwuid(posix_geteuid())['name'] ?? 'this user');
        }

        return 'this user';
    }
}

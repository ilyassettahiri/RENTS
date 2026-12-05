<?php

namespace App\Support;

use App\Models\ActivityLog;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;
use League\Flysystem\FileAttributes;

/**
 * Nightly copy of the files the website keeps on Cloudflare R2 (photos in the public bucket,
 * company documents and payment receipts in the private one) to the private backups bucket,
 * under files/photos/ and files/documents/. Only new or changed files are copied. When an
 * original is deleted, its copy moves to files-deleted/<date>/ and is removed 30 days later, as
 * the privacy policy says. Run by `php artisan backup:files` at 04:45 (routes/console.php).
 * The backups bucket has its own key (config/filesystems.php): a leaked website key can't empty it.
 */
class FileBackup
{
    public const COPIED = 'backup.files_copied';
    public const FAILED = 'backup.files_failed';
    public const ROOT = 'files';
    public const DELETED_ROOT = 'files-deleted';
    public const KEEP_DELETED_DAYS = 30;
    public const FRESH_HOURS = 26;

    /** Copies are only moved aside when fewer than half of the originals are gone at once: an emptied bucket is a problem to look at, not a cleanup. */
    public const GUARD_MIN_COPIES = 20;

    /** source disk => folder in the backups bucket */
    public static function sources(): array
    {
        $sources = ['spaces' => 'photos'];
        $sources[(string) config('filesystems.documents_disk', 'spaces')] ??= 'documents';

        return $sources;
    }

    /** Same bucket and key as the database copies (BACKUP_R2_* settings). */
    public static function configured(): bool
    {
        return OffsiteBackup::configured();
    }

    /**
     * @return array{copied:int, bytes:int, moved:int, purged:int, failed:int, files:int, errors:array<int,string>, blocked:array<int,string>}
     */
    public static function run(bool $dryRun = false, bool $acceptDeletions = false): array
    {
        $backups = Storage::disk('backups');
        $r = ['copied' => 0, 'bytes' => 0, 'moved' => 0, 'purged' => 0, 'failed' => 0, 'files' => 0, 'errors' => [], 'blocked' => []];
        $today = now()->toDateString();

        foreach (self::sources() as $disk => $folder) {
            $source = Storage::disk($disk);
            $originals = self::sizes($source, ''); // throws when the bucket can't be listed
            $copies = self::sizes($backups, self::ROOT . "/{$folder}");
            $r['files'] += count($originals);

            foreach ($originals as $path => $size) {
                if (($copies[$path] ?? null) === $size) {
                    continue;
                }
                if (!$dryRun) {
                    try {
                        $stream = $source->readStream($path);
                        if (!is_resource($stream)) {
                            throw new \RuntimeException('could not be read');
                        }
                        try {
                            $backups->writeStream(self::ROOT . "/{$folder}/{$path}", $stream);
                        } finally {
                            if (is_resource($stream)) {
                                fclose($stream);
                            }
                        }
                    } catch (\Throwable $e) {
                        $r['failed']++;
                        if (count($r['errors']) < 3) {
                            $r['errors'][] = "{$folder}/{$path}: " . mb_strimwidth($e->getMessage(), 0, 150, '…');
                        }
                        continue;
                    }
                }
                $r['copied']++;
                $r['bytes'] += $size;
            }

            // originals deleted since the last run: their copies wait 30 days in files-deleted/<today>/
            $gone = array_diff_key($copies, $originals);
            if (!$acceptDeletions && count($copies) >= self::GUARD_MIN_COPIES && count($gone) * 2 > count($copies)) {
                $r['blocked'][] = $folder;
                continue;
            }
            foreach (array_keys($gone) as $path) {
                if (!$dryRun) {
                    $backups->move(self::ROOT . "/{$folder}/{$path}", self::DELETED_ROOT . "/{$today}/{$folder}/{$path}");
                }
                $r['moved']++;
            }
        }

        // ... and are removed 30 days after the original was deleted
        $limit = now()->subDays(self::KEEP_DELETED_DAYS)->toDateString();
        foreach ($backups->directories(self::DELETED_ROOT) as $dir) {
            $date = basename($dir);
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) && $date < $limit) {
                if (!$dryRun) {
                    $backups->deleteDirectory($dir);
                }
                $r['purged']++;
            }
        }

        return $r;
    }

    /** For the morning summary: ok when the last full copy is less than 26 hours old. */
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
            'files' => $last->details['files'] ?? null,
            'copied' => $last->details['copied'] ?? null,
            'message' => $failure->details['message'] ?? null,
        ];
    }

    /** path (relative to $prefix) => size in bytes, for every file under $prefix */
    private static function sizes(Filesystem $disk, string $prefix): array
    {
        $sizes = [];
        $cut = $prefix === '' ? 0 : strlen(rtrim($prefix, '/')) + 1;
        foreach ($disk->getDriver()->listContents($prefix, true) as $item) {
            if ($item instanceof FileAttributes) {
                $sizes[substr($item->path(), $cut)] = (int) $item->fileSize();
            }
        }

        return $sizes;
    }
}

<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Mail\AdminDailySummaryMail;
use App\Support\OffsiteBackup;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * backup:offsite: last night's database backup copied off the server, to the private R2 bucket.
 * The bucket is faked (Storage::fake) and the server's backup folder is a test folder.
 */
class BackupOffsiteTest extends RentsTestCase
{
    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = storage_path('framework/testing/offsite-backup-src');
        File::deleteDirectory($this->dir);
        File::ensureDirectoryExists($this->dir);
        Storage::fake('backups');
        config([
            'backup.local_dir' => $this->dir,
            'filesystems.disks.backups.key' => 'test-key',
            'filesystems.disks.backups.secret' => 'test-secret',
            'filesystems.disks.backups.bucket' => 'test-bucket',
            'filesystems.disks.backups.endpoint' => 'https://r2.test.local',
        ]);
    }

    protected function tearDown(): void
    {
        File::deleteDirectory($this->dir);
        File::deleteDirectory(storage_path('framework/testing/disks/backups')); // the faked bucket
        parent::tearDown();
    }

    private function backupName(\DateTimeInterface $at): string
    {
        return 'rents-' . $at->format('Y-m-d-Hi') . '.sql.gz';
    }

    /** A believable backup made $hoursAgo hours ago: a gzip mysqldump with its header and, if complete, its last line. */
    private function dump(float $hoursAgo, bool $complete = true): string
    {
        $at = now()->subSeconds((int) round($hoursAgo * 3600));
        $sql = "-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)\n--\n-- Host: localhost    Database: test\n";
        for ($i = 0; $i < 400; $i++) {
            $sql .= "INSERT INTO `t` VALUES ({$i},'" . bin2hex(random_bytes(16)) . "');\n";
        }
        if ($complete) {
            $sql .= "\n-- Dump completed on {$at->format('Y-m-d H:i:s')}\n";
        }
        $path = $this->dir . '/' . $this->backupName($at);
        file_put_contents($path, gzencode($sql));
        touch($path, $at->getTimestamp());

        return $path;
    }

    private function putInBucket(int $daysAgo): string
    {
        $name = $this->backupName(now()->subDays($daysAgo)->setTime(3, 30));
        Storage::disk('backups')->put("rents-db/{$name}", 'an older copy');

        return $name;
    }

    private function activity(string $action)
    {
        return DB::table('activity_log')->where('action', $action)->orderBy('id')->get()
            ->map(fn ($a) => (object) ['role' => $a->actor_role, 'details' => json_decode($a->details, true)]);
    }

    public function test_it_copies_last_nights_backup_and_records_it(): void
    {
        $older = $this->dump(30.5);
        $path = $this->dump(6.5); // 03:30 today
        $name = basename($path);

        $this->artisan('backup:offsite')->expectsOutputToContain("Copied {$name}")->assertSuccessful();

        $bucket = Storage::disk('backups');
        $bucket->assertExists("rents-db/{$name}");
        $bucket->assertMissing('rents-db/' . basename($older));
        $this->assertSame(md5_file($path), md5($bucket->get("rents-db/{$name}")), 'the copy is identical');

        $logged = $this->activity(OffsiteBackup::COPIED);
        $this->assertCount(1, $logged);
        $this->assertSame('system', $logged[0]->role);
        $this->assertSame(['file' => $name, 'size' => filesize($path), 'copies' => 1, 'deleted' => 0], $logged[0]->details);

        $status = OffsiteBackup::status();
        $this->assertSame('ok', $status['status']);
        $this->assertSame($name, $status['file']);
        $this->assertSame(now()->format('Y-m-d H:i'), $status['last_copy_at']);
    }

    public function test_running_it_again_copies_nothing(): void
    {
        $name = basename($this->dump(6.5));

        $this->artisan('backup:offsite')->assertSuccessful();
        $this->artisan('backup:offsite')->expectsOutputToContain("{$name} is already in the bucket")->assertSuccessful();

        $this->assertCount(1, $this->activity(OffsiteBackup::COPIED));
        $this->assertCount(0, $this->activity(OffsiteBackup::FAILED));
    }

    public function test_it_keeps_30_days_of_copies(): void
    {
        $names = [];
        foreach (range(1, 40) as $days) {
            $names[$days] = $this->putInBucket($days);
        }
        Storage::disk('backups')->put('rents-db/notes.txt', 'not a backup');
        Storage::disk('backups')->put('rents-db/other-2020-01-01.sql.gz', 'not named like the backups');
        $this->dump(6.5);

        $this->artisan('backup:offsite')->assertSuccessful();

        $bucket = Storage::disk('backups');
        foreach ($names as $days => $name) {
            $days <= 30 ? $bucket->assertExists("rents-db/{$name}") : $bucket->assertMissing("rents-db/{$name}");
        }
        $bucket->assertExists('rents-db/notes.txt');
        $bucket->assertExists('rents-db/other-2020-01-01.sql.gz');
        $this->assertSame(['copies' => 31, 'deleted' => 10], array_intersect_key($this->activity(OffsiteBackup::COPIED)[0]->details, ['copies' => 1, 'deleted' => 1]));
    }

    public function test_it_never_keeps_fewer_than_10_copies(): void
    {
        // copies stopped for two months, then start again: the last ones are kept anyway
        $names = [];
        foreach (range(60, 71) as $days) {
            $names[$days] = $this->putInBucket($days);
        }
        $this->dump(6.5);

        $this->artisan('backup:offsite')->assertSuccessful();

        $bucket = Storage::disk('backups');
        foreach ($names as $days => $name) {
            $days <= 68 ? $bucket->assertExists("rents-db/{$name}") : $bucket->assertMissing("rents-db/{$name}");
        }
        $this->assertSame(10, $this->activity(OffsiteBackup::COPIED)[0]->details['copies']);
    }

    public function test_it_fails_when_the_nightly_backup_has_stopped(): void
    {
        $this->dump(30.5);

        $this->artisan('backup:offsite')->expectsOutputToContain('the nightly backup has stopped')->assertFailed();

        $this->assertSame([], Storage::disk('backups')->allFiles());
        $failed = $this->activity(OffsiteBackup::FAILED);
        $this->assertCount(1, $failed);
        $this->assertSame('too_old', $failed[0]->details['reason']);
        $this->assertSame(['status' => 'missing', 'reason' => 'too_old'], array_intersect_key(OffsiteBackup::status(), ['status' => 1, 'reason' => 1]));
    }

    public function test_it_fails_when_last_nights_backup_is_missing(): void
    {
        // the newest backup is from yesterday morning and was copied then: nothing new last night
        $path = $this->dump(23);
        Storage::disk('backups')->put('rents-db/' . basename($path), file_get_contents($path));

        $this->artisan('backup:offsite')->expectsOutputToContain('No new backup was made on the server last night')->assertFailed();

        $this->assertSame('not_new', $this->activity(OffsiteBackup::FAILED)[0]->details['reason']);
    }

    public function test_a_damaged_or_unfinished_backup_is_not_copied(): void
    {
        $cases = [
            'unfinished dump' => fn () => $this->dump(6.5, false),
            'cut-off file' => function () {
                $path = $this->dump(6.5);
                $bytes = file_get_contents($path);
                file_put_contents($path, substr($bytes, 0, intdiv(strlen($bytes), 2)));
                touch($path, now()->subHours(6)->getTimestamp());
                return $path;
            },
            'empty dump' => function () {
                $path = $this->dir . '/' . $this->backupName(now()->subHours(6));
                file_put_contents($path, gzencode(''));
                touch($path, now()->subHours(6)->getTimestamp());
                return $path;
            },
        ];
        foreach ($cases as $label => $make) {
            File::cleanDirectory($this->dir);
            $make();
            $this->artisan('backup:offsite')->assertFailed();
            $this->assertSame('bad_file', $this->activity(OffsiteBackup::FAILED)->last()->details['reason'], $label);
        }
        $this->assertSame([], Storage::disk('backups')->allFiles());
        $this->assertCount(0, $this->activity(OffsiteBackup::COPIED));
    }

    public function test_missing_or_unreadable_backups_are_reported(): void
    {
        $this->artisan('backup:offsite')->expectsOutputToContain('No backup file')->assertFailed();
        $this->assertSame('no_backup', $this->activity(OffsiteBackup::FAILED)->last()->details['reason']);

        config(['backup.local_dir' => $this->dir . '/missing']);
        $this->artisan('backup:offsite')->assertFailed();
        $this->assertSame('not_readable', $this->activity(OffsiteBackup::FAILED)->last()->details['reason']);

        if (function_exists('posix_geteuid') && posix_geteuid() === 0) {
            return; // root reads everything
        }
        config(['backup.local_dir' => $this->dir]);
        $path = $this->dump(6.5);
        chmod($path, 0000);
        try {
            $this->artisan('backup:offsite')->expectsOutputToContain('file permissions')->assertFailed();
            $this->assertSame('not_readable', $this->activity(OffsiteBackup::FAILED)->last()->details['reason']);
        } finally {
            chmod($path, 0644);
        }
    }

    public function test_nothing_happens_when_it_is_not_set_up(): void
    {
        config(['filesystems.disks.backups.key' => null]);
        $this->dump(6.5);

        $this->artisan('backup:offsite')->expectsOutputToContain('not set up')->assertSuccessful();

        $this->assertSame([], Storage::disk('backups')->allFiles());
        $this->assertCount(0, $this->activity(OffsiteBackup::COPIED));
        $this->assertCount(0, $this->activity(OffsiteBackup::FAILED));
        $this->assertSame(['status' => 'not_configured'], OffsiteBackup::status());
    }

    public function test_a_dry_run_changes_nothing(): void
    {
        foreach (range(1, 40) as $days) {
            $this->putInBucket($days);
        }
        $name = basename($this->dump(6.5));

        $this->artisan('backup:offsite --dry-run')
            ->expectsOutputToContain("Would copy {$name}")
            ->expectsOutputToContain('Would delete 10 old copies')
            ->assertSuccessful();

        $this->assertCount(40, Storage::disk('backups')->files('rents-db'));
        Storage::disk('backups')->assertMissing("rents-db/{$name}");
        $this->assertCount(0, $this->activity(OffsiteBackup::COPIED));
    }

    public function test_the_team_sees_copies_in_the_activity_history(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->dump(6.5);
        $this->artisan('backup:offsite')->assertSuccessful();

        $rows = collect($this->api('GET', 'admin/activity?type=backup', [], $admin)->assertOk()->json('data'));
        $this->assertSame([OffsiteBackup::COPIED], $rows->pluck('action')->unique()->values()->all());
        $this->assertSame('system', $rows->first()['actor']['role']);
    }

    public function test_the_morning_summary_says_when_the_last_copy_left_the_server(): void
    {
        $day = now()->subYears(3)->startOfDay();

        // set up, but nothing copied yet: the email is sent and says so
        $s = AdminDailySummary::build($day);
        $this->assertSame('missing', $s['system']['backup']['status']);
        $this->assertTrue($s['has_content']);
        $mail = new AdminDailySummaryMail($s, 'fr');
        $this->assertStringContainsString('Aucune copie hors du serveur', $mail->render());
        $this->assertStringContainsString('sauvegarde à vérifier', $mail->subject);

        // copied this morning
        $this->dump(6.5);
        $this->artisan('backup:offsite')->assertSuccessful();
        $s = AdminDailySummary::build($day);
        $this->assertSame('ok', $s['system']['backup']['status']);
        $html = (new AdminDailySummaryMail($s, 'en'))->render();
        $this->assertStringContainsString('Last copy off the server', $html);
        $this->assertStringContainsString(now()->format('H:i') . ' UTC', $html);

        // two days later, the nightly backup has stopped
        $this->travel(2)->days();
        $this->artisan('backup:offsite')->assertFailed();
        $s = AdminDailySummary::build($day);
        $this->assertSame('missing', $s['system']['backup']['status']);
        $this->assertSame('too_old', $s['system']['backup']['reason']);
        $html = (new AdminDailySummaryMail($s, 'fr'))->render();
        $this->assertStringContainsString('Aucune copie hors du serveur depuis le', $html);
        $this->assertStringContainsString('La sauvegarde de nuit du serveur', $html);

        // not set up: one quiet line, and it doesn't make the email go out on its own
        config(['filesystems.disks.backups.bucket' => '']);
        $s = AdminDailySummary::build($day);
        $this->assertSame(['status' => 'not_configured'], $s['system']['backup']);
        $this->assertStringContainsString('BACKUP_R2_', (new AdminDailySummaryMail($s, 'en'))->render());
    }
}

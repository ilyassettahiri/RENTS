<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Mail\AdminDailySummaryMail;
use App\Models\ActivityLog;
use App\Support\FileBackup;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

/**
 * backup:files: new photos, documents and receipts copied to the private backups bucket, copies
 * of deleted files kept 30 days. All three buckets are faked (Storage::fake).
 */
class FileBackupTest extends RentsTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('spaces');
        Storage::fake('documents');
        Storage::fake('backups');
        config([
            'filesystems.documents_disk' => 'documents',
            'filesystems.disks.backups.key' => 'test-key',
            'filesystems.disks.backups.secret' => 'test-secret',
            'filesystems.disks.backups.bucket' => 'test-bucket',
            'filesystems.disks.backups.endpoint' => 'https://r2.test.local',
        ]);
    }

    protected function tearDown(): void
    {
        foreach (['spaces', 'documents', 'backups'] as $disk) {
            File::deleteDirectory(storage_path("framework/testing/disks/{$disk}"));
        }
        parent::tearDown();
    }

    private function lastLog(string $action): ?ActivityLog
    {
        return ActivityLog::query()->where('action', $action)->orderByDesc('id')->first();
    }

    public function test_it_copies_new_photos_and_documents_and_records_it(): void
    {
        Storage::disk('spaces')->put('storage/listingimages/a.jpg', 'photo-a');
        Storage::disk('spaces')->put('storage/userimages/b.png', 'photo-bb');
        Storage::disk('documents')->put('stores/7/rc.pdf', 'document');

        $this->artisan('backup:files')->expectsOutputToContain('Copied 3 new or changed file(s)')->assertSuccessful();

        Storage::disk('backups')->assertExists(['files/photos/storage/listingimages/a.jpg', 'files/photos/storage/userimages/b.png', 'files/documents/stores/7/rc.pdf']);
        $this->assertSame('document', Storage::disk('backups')->get('files/documents/stores/7/rc.pdf'));
        $log = $this->lastLog(FileBackup::COPIED);
        $this->assertSame('backup', $log->subject_type);
        $this->assertSame(3, $log->details['files']);
        $this->assertSame(3, $log->details['copied']);
        $this->assertSame(23, $log->details['bytes']);

        // nothing new: nothing copied; a changed file is copied again
        $this->artisan('backup:files')->expectsOutputToContain('Copied 0 new or changed file(s)')->assertSuccessful();
        Storage::disk('spaces')->put('storage/listingimages/a.jpg', 'photo-a, edited');
        $this->artisan('backup:files')->expectsOutputToContain('Copied 1 new or changed file(s)')->assertSuccessful();
        $this->assertSame('photo-a, edited', Storage::disk('backups')->get('files/photos/storage/listingimages/a.jpg'));
    }

    public function test_copies_of_deleted_files_are_kept_30_days_then_removed(): void
    {
        Storage::disk('spaces')->put('p/keep.jpg', 'k');
        Storage::disk('spaces')->put('p/gone.jpg', 'g');
        $this->artisan('backup:files')->assertSuccessful();

        Storage::disk('spaces')->delete('p/gone.jpg');
        $this->artisan('backup:files')->expectsOutputToContain('1 copy(ies) of deleted files moved aside')->assertSuccessful();
        $deletedOn = now()->toDateString();
        Storage::disk('backups')->assertMissing('files/photos/p/gone.jpg');
        Storage::disk('backups')->assertExists(["files-deleted/{$deletedOn}/photos/p/gone.jpg", 'files/photos/p/keep.jpg']);

        $this->travel(30)->days();
        $this->artisan('backup:files')->assertSuccessful();
        Storage::disk('backups')->assertExists("files-deleted/{$deletedOn}/photos/p/gone.jpg");

        $this->travel(1)->days();
        $this->artisan('backup:files')->expectsOutputToContain('1 day(s) of old copies removed')->assertSuccessful();
        Storage::disk('backups')->assertMissing("files-deleted/{$deletedOn}/photos/p/gone.jpg");
        Storage::disk('backups')->assertExists('files/photos/p/keep.jpg');
    }

    public function test_an_emptied_bucket_does_not_empty_the_backup(): void
    {
        foreach (range(1, 24) as $i) {
            Storage::disk('spaces')->put("p/{$i}.jpg", "photo {$i}");
        }
        $this->artisan('backup:files')->assertSuccessful();

        // the bucket is emptied (by mistake or with a leaked key): the copies stay and the team is told
        foreach (range(1, 24) as $i) {
            Storage::disk('spaces')->delete("p/{$i}.jpg");
        }
        $this->artisan('backup:files')->expectsOutputToContain('More than half of the photos originals are gone')->assertFailed();
        Storage::disk('backups')->assertExists('files/photos/p/1.jpg');
        $this->assertStringContainsString('More than half of the photos originals are gone', $this->lastLog(FileBackup::FAILED)->details['message']);

        // a wanted clean-up goes through with --accept-deletions
        $this->artisan('backup:files --accept-deletions')->assertSuccessful();
        Storage::disk('backups')->assertMissing('files/photos/p/1.jpg');
        Storage::disk('backups')->assertExists('files-deleted/' . now()->toDateString() . '/photos/p/1.jpg');
    }

    public function test_a_bucket_that_cannot_be_read_is_reported(): void
    {
        config(['filesystems.disks.documents' => [
            'driver' => 's3', 'key' => 'k', 'secret' => 's', 'region' => 'auto', 'bucket' => 'b',
            'endpoint' => 'http://127.0.0.1:9', 'use_path_style_endpoint' => true, 'throw' => true,
            'retries' => 0, 'http' => ['connect_timeout' => 1, 'timeout' => 2],
        ]]);
        Storage::forgetDisk('documents');
        Storage::disk('spaces')->put('p/a.jpg', 'a');

        $this->artisan('backup:files')->expectsOutputToContain('Not fully copied')->assertFailed();

        $this->assertNotEmpty($this->lastLog(FileBackup::FAILED)->details['message']);
        $this->assertNull($this->lastLog(FileBackup::COPIED));
    }

    public function test_a_dry_run_changes_nothing(): void
    {
        Storage::disk('spaces')->put('p/a.jpg', 'a');

        $this->artisan('backup:files --dry-run')->expectsOutputToContain('Would copy: 1 new or changed file(s)')->assertSuccessful();

        Storage::disk('backups')->assertMissing('files/photos/p/a.jpg');
        $this->assertNull($this->lastLog(FileBackup::COPIED));
        $this->assertNull($this->lastLog(FileBackup::FAILED));
    }

    public function test_nothing_happens_when_it_is_not_set_up(): void
    {
        config(['filesystems.disks.backups.key' => null]);

        $this->artisan('backup:files')->expectsOutputToContain('not set up')->assertSuccessful();
        $this->assertSame(['status' => 'not_configured'], FileBackup::status());
    }

    public function test_the_morning_summary_says_when_photos_and_documents_were_last_copied(): void
    {
        $day = now()->subYears(3)->startOfDay();

        // set up, never copied: the email is sent and says so
        $s = AdminDailySummary::build($day);
        $this->assertSame('missing', $s['system']['file_backup']['status']);
        $this->assertTrue($s['has_content']);
        $mail = new AdminDailySummaryMail($s, 'fr');
        $this->assertStringContainsString("Les photos et documents n'ont pas encore été copiés", html_entity_decode($mail->render(), ENT_QUOTES));
        $this->assertStringContainsString('sauvegarde à vérifier', $mail->subject);

        // copied this morning
        Storage::disk('spaces')->put('p/a.jpg', 'a');
        $this->artisan('backup:files')->assertSuccessful();
        $s = AdminDailySummary::build($day);
        $this->assertSame('ok', $s['system']['file_backup']['status']);
        $html = (new AdminDailySummaryMail($s, 'en'))->render();
        $this->assertStringContainsString('Photos and documents backup', $html);
        $this->assertStringContainsString('1 file · 1 new or changed', $html);
        $this->assertStringContainsString(now()->format('H:i') . ' UTC', $html);

        // two days without a copy
        $this->travel(2)->days();
        $s = AdminDailySummary::build($day);
        $this->assertSame('missing', $s['system']['file_backup']['status']);
        $this->assertStringContainsString('Photos et documents non copiés depuis le', html_entity_decode((new AdminDailySummaryMail($s, 'fr'))->render(), ENT_QUOTES));
    }
}

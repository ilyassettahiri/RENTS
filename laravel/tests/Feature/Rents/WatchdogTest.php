<?php

namespace Tests\Feature\Rents;

use App\Mail\AdminNoticeMail;
use App\Support\Heartbeat;
use App\Support\Watchdog;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Mail;

/**
 * App\Support\Watchdog: emails to the super-admins when the scheduler or the queue workers stop,
 * or migrations wait, while the website still answers. Heartbeat and migration files live in
 * test folders; mails are faked.
 */
class WatchdogTest extends RentsTestCase
{
    private string $dir;
    private string $migrations;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = storage_path('framework/testing/watchdog-heartbeat');
        $this->migrations = storage_path('framework/testing/watchdog-migrations');
        foreach ([$this->dir, $this->migrations] as $dir) {
            File::deleteDirectory($dir);
            File::ensureDirectoryExists($dir);
        }
        Heartbeat::$dir = $this->dir;
        Watchdog::$migrationsPath = $this->migrations;
        Cache::flush();
        Mail::fake();
    }

    protected function tearDown(): void
    {
        Heartbeat::$dir = null;
        Watchdog::$migrationsPath = null;
        Watchdog::$enabled = null;
        File::deleteDirectory($this->dir);
        File::deleteDirectory($this->migrations);
        parent::tearDown();
    }

    private function beatMinutesAgo(string $name, int $minutes): void
    {
        touch(Heartbeat::path($name), time() - $minutes * 60);
    }

    private function sent(string $email, string $subjectPart = ''): \Illuminate\Support\Collection
    {
        return Mail::sent(AdminNoticeMail::class, fn ($m) => $m->hasTo($email) && str_contains($m->noticeSubject, $subjectPart));
    }

    public function test_a_stopped_scheduler_is_emailed_once_reminded_after_six_hours_then_reported_fixed(): void
    {
        $fr = $this->makeUser('super-admin');
        $en = $this->makeUser('super-admin', ['locale' => 'en']);
        $seller = $this->makeUser('seller');
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 20);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);

        Watchdog::check();
        $alert = $this->sent($fr->email)->sole();
        $this->assertSame('Alerte : le planificateur est arrêté', $alert->noticeSubject);
        $this->assertSame('fr', $alert->lang);
        $this->assertStringContainsString('depuis 20 min (dernier signal : ', $alert->noticeText);
        $this->assertStringContainsString('heure du Maroc', $alert->noticeText);
        $this->assertStringContainsString('sudo -u www-data php artisan schedule:run', $alert->noticeText);
        $this->assertSame('Alert: the scheduler has stopped', $this->sent($en->email)->sole()->noticeSubject);
        $this->assertCount(0, $this->sent($seller->email));

        // Still stopped a little later: no second email
        Watchdog::check();
        $this->assertCount(1, $this->sent($fr->email));

        // Still stopped 6 hours later: a reminder with the whole duration
        $this->travel(6)->hours();
        Watchdog::check();
        $reminder = $this->sent($fr->email, 'Rappel')->sole();
        $this->assertSame('Rappel : le planificateur est arrêté', $reminder->noticeSubject);
        $this->assertStringContainsString('depuis 6 h 20', $reminder->noticeText);
        $this->assertCount(1, $this->sent($en->email, 'Reminder: the scheduler has stopped'));

        // Running again: one "back to normal" email, then nothing
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 0);
        Watchdog::check();
        Watchdog::check();
        $fixed = $this->sent($fr->email, 'Rétabli')->sole();
        $this->assertSame('Rétabli : le planificateur tourne de nouveau', $fixed->noticeSubject);
        $this->assertStringContainsString('arrêté pendant environ 6 h 20', $fixed->noticeText);
        $this->assertCount(1, $this->sent($en->email, 'Back to normal: the scheduler runs again'));
        $this->assertCount(3, $this->sent($fr->email));
    }

    public function test_a_stopped_queue_says_how_to_restart_the_workers_and_waits_while_the_scheduler_is_down(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 2);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 30);

        Watchdog::check();
        $alert = $this->sent($admin->email)->sole();
        $this->assertSame("Alerte : les emails ne partent plus (file d'attente arrêtée)", $alert->noticeSubject);
        $this->assertStringContainsString('depuis 30 min', $alert->noticeText);
        $this->assertStringContainsString('supervisorctl start rents-worker:*', $alert->noticeText);

        // The scheduler stops too: the queue can't be judged any more (its heartbeat is a job the
        // scheduler sends), so only the scheduler is reported, and no "back to normal" for the queue.
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 30);
        Watchdog::check();
        $this->assertCount(1, $this->sent($admin->email, 'le planificateur est arrêté'));
        $this->assertCount(0, $this->sent($admin->email, 'Rétabli'));

        // Both run again: two "back to normal" emails
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 0);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 0);
        Watchdog::check();
        $this->assertCount(1, $this->sent($admin->email, 'Rétabli : le planificateur tourne de nouveau'));
        $this->assertCount(1, $this->sent($admin->email, "Rétabli : la file d'attente tourne de nouveau"));
    }

    public function test_migrations_still_waiting_ten_minutes_after_new_code_arrives_are_emailed_with_their_names(): void
    {
        $admin = $this->makeUser('super-admin', ['locale' => 'en']);
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 1);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);
        // One migration the database has already run, one new
        File::put($this->migrations . '/2026_12_05_000000_user_locale.php', "<?php\n");
        File::put($this->migrations . '/2099_01_01_000000_watchdog_test_table.php', "<?php\n");
        $this->assertSame(['2099_01_01_000000_watchdog_test_table'], Watchdog::pendingMigrations());

        // Just copied: the deploy may still be about to run migrate
        Watchdog::check();
        Mail::assertNothingSent();

        $this->travel(11)->minutes();
        Watchdog::check();
        $alert = $this->sent($admin->email)->sole();
        $this->assertSame('Alert: migrations to run on the server', $alert->noticeSubject);
        $this->assertStringContainsString("1 migration hasn't been run (waiting for at least 11 min):\n- 2099_01_01_000000_watchdog_test_table", $alert->noticeText);
        $this->assertStringNotContainsString('user_locale', $alert->noticeText);
        $this->assertStringContainsString('php artisan migrate --force', $alert->noticeText);

        // migrate has run
        File::delete($this->migrations . '/2099_01_01_000000_watchdog_test_table.php');
        Watchdog::check();
        $this->assertCount(1, $this->sent($admin->email, 'Back to normal: migrations run'));
    }

    public function test_it_runs_after_production_web_requests_only_and_at_most_every_five_minutes(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 20);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);

        // Tests run in the console and not in production: off
        $this->getJson('/api/v2/health')->assertStatus(503);
        Mail::assertNothingSent();

        // On: the request is answered first, then the check runs (terminating callback)
        Watchdog::$enabled = true;
        $this->getJson('/api/v2/health')->assertStatus(503);
        $this->assertCount(1, $this->sent($admin->email, 'le planificateur est arrêté'));

        // Fixed a minute later: not checked again before 5 minutes have passed
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 0);
        $this->travel(1)->minutes();
        $this->getJson('/api/v2/health')->assertOk();
        $this->assertCount(0, $this->sent($admin->email, 'Rétabli'));

        $this->travel(5)->minutes();
        $this->getJson('/api/v2/health')->assertOk();
        $this->assertCount(1, $this->sent($admin->email, 'Rétabli'));
    }

    public function test_a_mail_failure_never_breaks_the_request_and_is_tried_again(): void
    {
        $this->makeUser('super-admin');
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 20);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('smtp down'));
        Watchdog::$enabled = true;

        $this->getJson('/api/v2/health')->assertStatus(503);

        // Nothing went out, so it isn't recorded as reported: the next check emails again
        $this->assertNull(Cache::get('watchdog:open:scheduler'));
    }
}

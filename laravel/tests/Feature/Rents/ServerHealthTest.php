<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Jobs\QueueHeartbeat;
use App\Mail\AdminDailySummaryMail;
use App\Support\Heartbeat;
use App\Support\ServerDisk;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Queue;

/**
 * GET /api/v2/health (uptime monitor: database, scheduler and queue heartbeats) and the
 * server disk line of the morning summary. Heartbeat files live in a test folder.
 */
class ServerHealthTest extends RentsTestCase
{
    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = storage_path('framework/testing/heartbeat');
        File::deleteDirectory($this->dir);
        File::ensureDirectoryExists($this->dir);
        Heartbeat::$dir = $this->dir;
    }

    protected function tearDown(): void
    {
        Heartbeat::$dir = null;
        ServerDisk::$sizesUsing = null;
        File::deleteDirectory($this->dir);
        parent::tearDown();
    }

    private function beatMinutesAgo(string $name, int $minutes): void
    {
        touch(Heartbeat::path($name), time() - $minutes * 60);
    }

    private function scheduled(string $name)
    {
        return collect(app(Schedule::class)->events())->first(fn ($e) => $e->description === $name);
    }

    public function test_it_is_ok_when_the_database_scheduler_and_queue_all_run(): void
    {
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 3);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 4);

        $r = $this->getJson('/api/v2/health')->assertOk()->assertExactJson(['status' => 'ok']);
        $this->assertStringContainsString('no-store', $r->headers->get('Cache-Control'));
    }

    public function test_it_fails_when_the_scheduler_has_stopped_or_never_ran(): void
    {
        $this->getJson('/api/v2/health')->assertStatus(503)
            ->assertExactJson(['status' => 'down', 'failing' => ['scheduler']]);

        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 16);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);
        $this->getJson('/api/v2/health')->assertStatus(503)->assertJsonPath('failing', ['scheduler']);
    }

    public function test_it_fails_when_the_queue_worker_has_stopped(): void
    {
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 2);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 40);

        $this->getJson('/api/v2/health')->assertStatus(503)->assertExactJson(['status' => 'down', 'failing' => ['queue']]);
    }

    public function test_it_fails_when_the_database_does_not_answer(): void
    {
        $this->beatMinutesAgo(Heartbeat::SCHEDULER, 1);
        $this->beatMinutesAgo(Heartbeat::QUEUE, 1);
        $default = DB::getDefaultConnection();
        config(['database.connections.health_broken' => ['driver' => 'sqlite', 'database' => $this->dir . '/missing/db.sqlite', 'prefix' => '']]);
        DB::setDefaultConnection('health_broken');
        try {
            $this->getJson('/api/v2/health')->assertStatus(503)->assertJsonPath('failing', ['database']);
        } finally {
            DB::setDefaultConnection($default);
        }
    }

    public function test_the_scheduler_writes_its_heartbeat_and_sends_the_queue_one_every_5_minutes(): void
    {
        $scheduler = $this->scheduled('heartbeat:scheduler');
        $queue = $this->scheduled('heartbeat:queue');
        $this->assertNotNull($scheduler);
        $this->assertNotNull($queue);
        $this->assertSame('*/5 * * * *', $scheduler->expression);
        $this->assertSame('*/5 * * * *', $queue->expression);

        $this->assertNull(Heartbeat::age(Heartbeat::SCHEDULER));
        $scheduler->run(app());
        $this->assertTrue(Heartbeat::fresh(Heartbeat::SCHEDULER));

        Queue::fake();
        $queue->run(app());
        Queue::assertPushed(QueueHeartbeat::class);

        // the worker runs the job: the queue's heartbeat is fresh
        $this->assertFalse(Heartbeat::fresh(Heartbeat::QUEUE));
        (new QueueHeartbeat())->handle();
        $this->assertTrue(Heartbeat::fresh(Heartbeat::QUEUE));
        $this->getJson('/api/v2/health')->assertOk();
    }

    public function test_the_morning_summary_shows_the_disk_and_warns_when_it_runs_low(): void
    {
        $gb = 1024 ** 3;
        $day = now()->subYears(3)->startOfDay();

        ServerDisk::$sizesUsing = fn () => [30 * $gb, 40 * $gb];
        $s = AdminDailySummary::build($day);
        $this->assertSame(75, $s['system']['disk']['free_percent']);
        $this->assertFalse($s['system']['disk']['low']);
        $mail = new AdminDailySummaryMail($s, 'en');
        $html = $mail->render();
        $this->assertStringContainsString('Server disk', $html);
        $this->assertStringContainsString('30.0 GB free of 40.0 GB (75%)', $html);
        $this->assertStringNotContainsString('low disk space', $mail->subject);

        // 4 GB left of 40: the email is sent even on a quiet day, and says so in its subject
        ServerDisk::$sizesUsing = fn () => [4 * $gb, 40 * $gb];
        $s = AdminDailySummary::build($day);
        $this->assertTrue($s['system']['disk']['low']);
        $this->assertTrue($s['has_content']);
        $mail = new AdminDailySummaryMail($s, 'fr');
        $html = $mail->render();
        $this->assertStringContainsString('espace disque faible', $mail->subject);
        $this->assertStringContainsString('4,0 Go libres sur 40,0 Go', $html);
        $this->assertStringContainsString('un disque plein arrête la base de données', $html);

        // the real disk can be read here
        ServerDisk::$sizesUsing = null;
        $real = ServerDisk::status();
        $this->assertGreaterThan(0, $real['total']);
        $this->assertNotNull($real['free_percent']);
    }
}

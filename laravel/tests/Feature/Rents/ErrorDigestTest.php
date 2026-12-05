<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Mail\AdminDailySummaryMail;
use App\Support\ErrorDigest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\File;

/**
 * The "Server errors" section of the morning summary: errors read from Laravel's log files
 * (a test folder here), grouped, with personal data hidden.
 */
class ErrorDigestTest extends RentsTestCase
{
    private string $dir;
    private Carbon $day;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = storage_path('framework/testing/error-logs');
        File::deleteDirectory($this->dir);
        File::ensureDirectoryExists($this->dir);
        ErrorDigest::$dir = $this->dir;
        $this->day = now()->subYears(3)->startOfDay(); // far from any real data
    }

    protected function tearDown(): void
    {
        ErrorDigest::$dir = null;
        File::deleteDirectory($this->dir);
        parent::tearDown();
    }

    private function at(string $time, int $days = 0): string
    {
        return $this->day->copy()->addDays($days)->format('Y-m-d') . ' ' . $time;
    }

    private function writeLog(string $name, array $lines, ?int $changedAt = null): void
    {
        $path = "{$this->dir}/{$name}";
        file_put_contents($path, implode("\n", $lines) . "\n");
        touch($path, $changedAt ?? $this->day->copy()->addDay()->addHours(8)->getTimestamp());
    }

    /** A database error as Laravel logs it: the query with its values, then the exception and its stack trace. */
    private function queryError(string $time, string $email): array
    {
        return [
            "[{$time}] production.ERROR: SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry '{$email}' for key 'users_email_unique' (Connection: mysql, SQL: insert into `users` (`email`) values ({$email})) {\"exception\":\"[object] (Illuminate\\\\Database\\\\QueryException(code: 23000): SQLSTATE[23000]: Integrity constraint violation at /var/www/RENTS/laravel/vendor/laravel/framework/src/Illuminate/Database/Connection.php:825)",
            '[stacktrace]',
            '#0 /var/www/RENTS/laravel/vendor/laravel/framework/src/Illuminate/Database/Connection.php(779): Illuminate\\Database\\Connection->runQueryCallback()',
            '#1 {main}',
            '"} ',
        ];
    }

    private function digest(): array
    {
        return ErrorDigest::between($this->day->copy()->startOfDay(), $this->day->copy()->endOfDay());
    }

    public function test_it_counts_the_days_errors_groups_them_and_hides_personal_data(): void
    {
        $this->writeLog('laravel.log', array_merge(
            ["[{$this->at('23:10:00', -1)}] production.ERROR: The day before"],
            $this->queryError($this->at('09:00:00'), 'jane.doe@example.com'),
            ["[{$this->at('09:30:00')}] production.WARNING: Slow request, only a warning"],
            $this->queryError($this->at('10:15:00'), 'other.person@example.org'),
            ["[{$this->at('12:00:00')}] production.ERROR: Unable to write file at location: storage/listingimages/123.jpg. {\"exception\":\"[object] (League\\\\Flysystem\\\\UnableToWriteFile(code: 0): Unable to write at /x.php:2)"],
            ["[{$this->at('13:00:00')}] production.CRITICAL: Payment notice failed for +212 612-345678"],
            // a visitor's mistake (JSON:API 404/422) is not counted; a JSON:API 500 is
            ["[{$this->at('14:00:00')}] production.ERROR: JSON:API error {\"status\":404,\"errors\":[{\"status\":\"404\",\"title\":\"Not Found\"}],\"userId\":5,\"exception\":\"[object] (LaravelJsonApi\\\\Core\\\\Exceptions\\\\JsonApiException(code: 0): JSON:API error at /x.php:3)"],
            ["[{$this->at('14:05:00')}] production.ERROR: JSON:API error {\"status\":422,\"errors\":[{\"detail\":\"The title field is required.\"}],\"exception\":\"[object] (LaravelJsonApi\\\\Core\\\\Exceptions\\\\JsonApiException(code: 0): JSON:API error at /x.php:3)"],
            // the test suite's own simulated failures (run on the server) are not counted
            ["[{$this->at('14:30:00')}] testing.ERROR: Simulated failure from a test"],
            ["[{$this->at('15:00:00')}] production.ERROR: JSON:API error {\"status\":500,\"errors\":[{\"status\":\"500\"}],\"exception\":\"[object] (LaravelJsonApi\\\\Core\\\\Exceptions\\\\JsonApiException(code: 0): JSON:API error at /x.php:3)"],
            ["[{$this->at('01:00:00', 1)}] production.ERROR: The next morning, not this day"],
        ));
        // a daily log file of that day is read; one last changed days before is not
        $this->writeLog('laravel-' . $this->day->format('Y-m-d') . '.log', ["[{$this->at('18:00:00')}] production.ERROR: Mail could not be sent to sam@example.net"]);
        $this->writeLog('laravel-old.log', ["[{$this->at('11:00:00')}] production.ERROR: In an old file"], $this->day->copy()->subDays(3)->getTimestamp());

        $d = $this->digest();

        $this->assertSame(6, $d['total']);
        $this->assertSame(0, $d['more']);
        $this->assertCount(5, $d['groups']);
        $top = $d['groups'][0];
        $this->assertSame(2, $top['count']);
        $this->assertSame('QueryException', $top['class']);
        $this->assertSame($this->at('10:15:00'), $top['last_at']);
        $this->assertSame("SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry '…' for key 'users_email_unique'", $top['message']);

        $messages = collect($d['groups'])->pluck('message')->all();
        $this->assertSame('Unable to write file at location: storage/listingimages/123.jpg.', collect($d['groups'])->firstWhere('class', 'UnableToWriteFile')['message']);
        $this->assertContains('Payment notice failed for [number]', $messages);
        $this->assertContains('Mail could not be sent to [email]', $messages);
        $this->assertSame(['QueryException', null, 'JsonApiException', null, 'UnableToWriteFile'], collect($d['groups'])->pluck('class')->all()); // most recent first after the top one

        $all = json_encode($d);
        foreach (['jane.doe', 'other.person', 'sam@', 'insert into', '345678', 'day before', 'next morning', 'old file', 'Slow request', 'Not Found', 'title field', 'Simulated'] as $hidden) {
            $this->assertStringNotContainsString($hidden, $all);
        }
    }

    public function test_only_the_five_most_frequent_kinds_are_listed(): void
    {
        $lines = [];
        foreach (range(1, 7) as $kind) {
            foreach (range(1, $kind) as $n) {
                $lines[] = "[{$this->at(sprintf('%02d:%02d:00', $kind, $n))}] production.ERROR: Problem " . chr(64 + $kind) . ' happened';
            }
        }
        $this->writeLog('laravel.log', $lines);

        $d = $this->digest();

        $this->assertSame(28, $d['total']);
        $this->assertSame(2, $d['more']);
        $this->assertSame(['Problem G happened', 'Problem F happened', 'Problem E happened', 'Problem D happened', 'Problem C happened'], array_column($d['groups'], 'message'));
        $this->assertSame([7, 6, 5, 4, 3], array_column($d['groups'], 'count'));
    }

    public function test_long_logs_are_read_across_chunks(): void
    {
        $lines = [];
        for ($i = 0; $i < 3000; $i++) {
            $lines[] = "[{$this->at(sprintf('05:%02d:%02d', intdiv($i, 60) % 60, $i % 60))}] production.ERROR: Repeated failure " . str_repeat('x', 60);
            $lines[] = '#0 a stack trace line that is not an entry ' . str_repeat('y', 40);
        }
        $this->writeLog('laravel.log', $lines);

        $d = $this->digest();

        $this->assertSame(3000, $d['total']);
        $this->assertSame(3000, $d['groups'][0]['count']);
    }

    public function test_no_log_files_means_no_errors(): void
    {
        ErrorDigest::$dir = $this->dir . '/missing';

        $this->assertSame(['total' => 0, 'groups' => [], 'more' => 0], $this->digest());
    }

    public function test_the_morning_summary_lists_the_errors_and_says_so_in_its_subject(): void
    {
        $this->writeLog('laravel.log', $this->queryError($this->at('09:00:00'), 'jane.doe@example.com'));

        $s = AdminDailySummary::build($this->day);

        $this->assertSame(1, $s['system']['errors']['total']);
        $this->assertTrue($s['has_content']);
        $fr = new AdminDailySummaryMail($s, 'fr');
        $html = $fr->render();
        $this->assertStringContainsString('1 erreur serveur', $fr->subject);
        $this->assertStringContainsString('Erreurs du serveur (1)', $html);
        $this->assertStringContainsString('QueryException', $html);
        $this->assertStringContainsString('09:00 UTC', $html);
        $this->assertStringNotContainsString('jane.doe', $html);

        $en = new AdminDailySummaryMail($s, 'en');
        $this->assertStringContainsString('Server errors (1)', $en->render());
        $this->assertStringContainsString('1 server error', $en->subject);
    }
}

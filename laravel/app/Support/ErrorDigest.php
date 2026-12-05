<?php

namespace App\Support;

use Illuminate\Support\Carbon;

/**
 * The errors Laravel wrote to its log during a day, for the morning summary
 * (App\Console\Commands\AdminDailySummary): how many, and the most frequent kinds. Problems
 * like the listing-photo uploads that failed silently for a month (Oct-Dec 2026) show up the
 * next morning. Reads storage/logs/laravel.log (and laravel-YYYY-MM-DD.log when the log is daily)
 * from the end, at most the last 50 MB of each file. Email addresses, phone numbers and SQL
 * values are hidden, since the log can hold customer data.
 */
class ErrorDigest
{
    public const LEVELS = ['ERROR', 'CRITICAL', 'ALERT', 'EMERGENCY'];
    public const TOP = 5;
    public const MAX_BYTES = 50 * 1024 * 1024;

    /** "[2026-12-05 10:15:32] production.ERROR: message {context}" (Laravel's log format) */
    private const LINE = '/^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\] [\w.-]+\.([A-Z]+): (.*)$/';

    /** Folder of the log files (storage/logs); tests point it elsewhere. */
    public static ?string $dir = null;

    /**
     * @return array{total:int, groups:array<int,array{message:string,class:?string,level:string,count:int,last_at:string}>, more:int}
     */
    public static function between(Carbon $from, Carbon $to): array
    {
        $start = $from->format('Y-m-d H:i:s');
        $end = $to->format('Y-m-d H:i:s');
        $groups = [];
        $total = 0;

        foreach (self::files($from) as $file) {
            foreach (self::linesBackwards($file) as $line) {
                if (!preg_match(self::LINE, $line, $m)) {
                    continue; // stack trace and other continuation lines
                }
                if ($m[1] < $start) {
                    break; // the rest of the file is older
                }
                if ($m[1] > $end || !in_array($m[2], self::LEVELS, true)) {
                    continue;
                }
                // written by the test suite (APP_ENV=testing), if it is ever run on the server
                if (str_starts_with(substr($line, 22), 'testing.')) {
                    continue;
                }
                // laravel-json-api logs the visitor's mistakes as errors too ("JSON:API error"
                // {"status":404,...}: bad request, not found, invalid form): not a server problem
                if (preg_match('/^[^{]*\{"status":4\d\d[,}]/', $m[3])) {
                    continue;
                }
                $total++;
                $class = preg_match('/"exception":"\[object\] \(([A-Za-z0-9_\\\\]+)\(code:/', $m[3], $cm)
                    ? class_basename(str_replace('\\\\', '\\', $cm[1])) : null;
                $message = self::clean($m[3]);
                $key = $class . '|' . preg_replace(['/\d+/', "/'[^']*'/", '/"[^"]*"/'], ['#', "'?'", '"?"'], mb_strtolower($message));
                if (!isset($groups[$key])) {
                    // lines are read newest first: the first one seen is the latest
                    $groups[$key] = ['message' => $message, 'class' => $class, 'level' => $m[2], 'count' => 0, 'last_at' => $m[1]];
                }
                $groups[$key]['count']++;
            }
        }

        $groups = collect($groups)->sortBy([['count', 'desc'], ['last_at', 'desc']])->values();

        return [
            'total' => $total,
            'groups' => $groups->take(self::TOP)->all(),
            'more' => max(0, $groups->count() - self::TOP),
        ];
    }

    /** Laravel's log files written to since $from (a file last changed before then has nothing newer). */
    private static function files(Carbon $from): array
    {
        $dir = rtrim(self::$dir ?? storage_path('logs'), '/');

        return array_values(array_filter(glob($dir . '/laravel*.log') ?: [], fn ($f) => is_readable($f) && @filemtime($f) >= $from->getTimestamp()));
    }

    /** The file's lines, last one first, reading at most MAX_BYTES from the end. */
    private static function linesBackwards(string $file): \Generator
    {
        $fh = @fopen($file, 'rb');
        if (!$fh) {
            return;
        }
        try {
            fseek($fh, 0, SEEK_END);
            $pos = ftell($fh);
            $read = 0;
            $rest = '';
            while ($pos > 0 && $read < self::MAX_BYTES) {
                $len = min(65536, $pos);
                $pos -= $len;
                fseek($fh, $pos);
                $lines = explode("\n", fread($fh, $len) . $rest);
                $read += $len;
                $rest = array_shift($lines); // may be the end of a line that starts in the previous chunk
                for ($i = count($lines) - 1; $i >= 0; $i--) {
                    yield $lines[$i];
                }
            }
            if ($pos === 0 && $rest !== '') {
                yield $rest; // the first line of the file
            }
        } finally {
            fclose($fh);
        }
    }

    /** The message without its context, SQL values, email addresses or phone numbers, 200 characters at most. */
    private static function clean(string $message): string
    {
        // exception details and the stack trace follow the message as JSON
        $message = preg_split('/ \{"/', $message, 2)[0];
        // database errors carry the whole query with its values: keep the error only
        $message = preg_split('/ \((?:Connection: |SQL: )/', $message, 2)[0];
        $message = preg_replace("/Duplicate entry '[^']*'/", "Duplicate entry '…'", $message);
        $message = preg_replace('/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/', '[email]', $message);
        $message = preg_replace('/\+?\d(?:[ .-]?\d){7,}/', '[number]', $message);

        return trim(mb_strimwidth(trim($message), 0, 200, '…'));
    }
}

<?php

namespace App\Console\Commands;

use App\Support\ArticleHtml;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Text written by companies that rents.ma shows as HTML (listing and store descriptions, tour and
 * activity steps) is cleaned when saved since 2026-12-05 (Listing, Onlinestore, Tour, Activity).
 * This applies the same cleaning to what was saved before. Shows what would change; nothing is
 * saved without --fix. Saved with plain queries: no activity-log lines, "updated" dates unchanged.
 */
class CleanCompanyHtml extends Command
{
    protected $signature = 'content:clean-html {--fix : save the changes (otherwise only list them)}';

    protected $description = 'List (or with --fix, clean) company texts shown as HTML on rents.ma that were saved before they were cleaned on save';

    /** Rows listed in full; the totals always count everything */
    private const SHOWN = 50;

    public function handle(): int
    {
        $fix = (bool) $this->option('fix');
        $html = fn ($value) => ArticleHtml::cleanSeller($value);
        // Activity steps are typed as plain text in the portal (same rule as Activity::setAttribute)
        $plain = fn ($value) => strip_tags($value);
        $steps = fn (string $table) => array_values(array_filter(
            Schema::hasTable($table) ? Schema::getColumnListing($table) : [],
            fn ($column) => (bool) preg_match('/^answerdetail[a-z]$/', $column)
        ));

        $targets = [
            'listings' => [['description'], $html],
            'onlinestores' => [['description'], $html],
            'tours' => [$steps('tours'), $html],
            'activities' => [$steps('activities'), $plain],
        ];

        $rows = [];
        $perTable = [];
        foreach ($targets as $table => [$columns, $clean]) {
            if (!$columns) {
                continue;
            }
            $perTable[$table] = 0;
            DB::table($table)->select(array_merge(['id'], $columns))->orderBy('id')
                ->chunkById(200, function ($chunk) use ($table, $columns, $clean, $fix, &$rows, &$perTable) {
                    foreach ($chunk as $row) {
                        $changes = [];
                        foreach ($columns as $column) {
                            $before = $row->{$column};
                            if (!is_string($before) || $before === '') {
                                continue;
                            }
                            $after = $clean($before);
                            if ($after !== $before) {
                                $changes[$column] = $after;
                                $rows[] = [$table, $row->id, $column, self::removed($before, $after)];
                            }
                        }
                        if (!$changes) {
                            continue;
                        }
                        $perTable[$table]++;
                        if ($fix) {
                            DB::table($table)->where('id', $row->id)->update($changes);
                        }
                    }
                });
        }

        if ($rows) {
            $this->table(['table', 'id', 'field', 'removed'], array_slice($rows, 0, self::SHOWN));
            if (count($rows) > self::SHOWN) {
                $this->line('… and ' . (count($rows) - self::SHOWN) . ' more field(s).');
            }
        }
        foreach ($perTable as $table => $count) {
            $this->line(($fix ? 'Cleaned' : 'Would clean') . ": {$count} row(s) in {$table}");
        }
        if (!$fix && $rows) {
            $this->line('Run again with --fix to save these changes.');
        }
        if (!$rows) {
            $this->info('Nothing to clean.');
        }

        return self::SUCCESS;
    }

    /** What the cleaning removed, for the list: tags, risky attributes, or only the way it is written */
    private static function removed(string $before, string $after): string
    {
        $tags = function (string $html): array {
            preg_match_all('/<\s*([a-z][a-z0-9]*)/i', $html, $m);

            return array_count_values(array_map('strtolower', $m[1]));
        };
        $attributes = fn (string $html) => preg_match_all('/\s(on[a-z]+|style|href|src)\s*=/i', $html);

        $gone = [];
        $kept = $tags($after);
        foreach ($tags($before) as $tag => $count) {
            if (($kept[$tag] ?? 0) < $count) {
                $gone[] = "<{$tag}>";
            }
        }
        $parts = [];
        if ($gone) {
            $parts[] = 'tags ' . implode(' ', $gone);
        }
        $lostAttributes = $attributes($before) - $attributes($after);
        if ($lostAttributes > 0) {
            $parts[] = "{$lostAttributes} attribute(s) (onclick, style, links...)";
        }

        return $parts ? implode(', ', $parts) : 'nothing visible (only how the HTML is written)';
    }
}

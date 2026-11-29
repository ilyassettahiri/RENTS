<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/** Deletes activity history entries older than 12 months (data kept only as long as useful). */
class PruneActivityLog extends Command
{
    protected $signature = 'activity:prune {--months=12}';

    protected $description = 'Delete activity history entries older than 12 months';

    public function handle(): int
    {
        $before = now()->subMonths(max(1, (int) $this->option('months')));
        $total = 0;
        do { // in batches, so the table is never locked for long
            $deleted = DB::table('activity_log')->where('created_at', '<', $before)->limit(5000)->delete();
            $total += $deleted;
        } while ($deleted > 0);
        $this->info("Deleted {$total} activity entries older than {$before->toDateString()}.");
        return self::SUCCESS;
    }
}

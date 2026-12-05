<?php

namespace App\Jobs;

use App\Support\Heartbeat;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;

/**
 * Sent every 5 minutes by the scheduler (routes/console.php), on the same queue as the emails.
 * When the worker runs it, the queue's heartbeat file is touched; if the worker has stopped, the
 * file gets old and the uptime check fails (App\Support\Heartbeat, GET /api/v2/health).
 */
class QueueHeartbeat implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable;

    public int $tries = 1;

    public function handle(): void
    {
        Heartbeat::beat(Heartbeat::QUEUE);
    }
}

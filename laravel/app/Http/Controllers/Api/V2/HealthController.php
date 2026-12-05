<?php

namespace App\Http\Controllers\Api\V2;

use App\Http\Controllers\Controller;
use App\Support\Heartbeat;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/**
 * GET /api/v2/health, for an outside uptime monitor (it emails the team when this isn't a 200).
 * 503 when the database doesn't answer, or when the scheduler or the queue worker has stopped
 * (heartbeat older than 15 minutes, see App\Support\Heartbeat). The URL is public, so it only
 * says which part is failing, nothing else.
 */
class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $failing = [];
        try {
            DB::select('select 1');
        } catch (\Throwable $e) {
            $failing[] = 'database';
        }
        if (!Heartbeat::fresh(Heartbeat::SCHEDULER)) {
            $failing[] = 'scheduler';
        } elseif (!Heartbeat::fresh(Heartbeat::QUEUE)) {
            // the queue's heartbeat is a job the scheduler sends: it can only be judged while the scheduler runs
            $failing[] = 'queue';
        }

        return response()
            ->json($failing ? ['status' => 'down', 'failing' => $failing] : ['status' => 'ok'], $failing ? 503 : 200)
            ->header('Cache-Control', 'no-store');
    }
}

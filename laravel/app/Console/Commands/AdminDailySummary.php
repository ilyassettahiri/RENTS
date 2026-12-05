<?php

namespace App\Console\Commands;

use App\Mail\AdminDailySummaryMail;
use App\Models\Onlinestore;
use App\Models\User;
use App\Support\ListingDates;
use App\Support\ErrorDigest;
use App\Support\FileBackup;
use App\Support\OffsiteBackup;
use App\Support\ServerDisk;
use App\Support\SubscriptionSettings;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;

/**
 * Morning email to the rents.ma team (super-admins): what needs action now, what happened
 * yesterday and anything suspicious. Not sent on a quiet day, nor when switched off in
 * admin.rents.ma > Settings. Scheduled at 08:30 (routes/console.php).
 */
class AdminDailySummary extends Command
{
    protected $signature = 'admin:daily-summary {--date= : the day to summarise (YYYY-MM-DD), yesterday by default} {--dry-run : show the numbers, send nothing}';

    protected $description = 'Email the daily summary of rents.ma to super-admins';

    /** Emails / tasks still waiting in the queue at summary time from which it looks stuck */
    public const QUEUE_STUCK_AT = 20;

    public function handle(): int
    {
        if (!SubscriptionSettings::get()->dailySummary() && !$this->option('dry-run')) {
            $this->info('Daily summary is switched off in Settings.');
            return self::SUCCESS;
        }

        $day = $this->option('date') ? Carbon::parse($this->option('date'))->startOfDay() : now()->subDay()->startOfDay();
        $summary = self::build($day);

        if ($this->option('dry-run')) {
            $this->line(json_encode($summary, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
            return self::SUCCESS;
        }
        if (!$summary['has_content']) {
            $this->info('Quiet day: nothing to send.');
            return self::SUCCESS;
        }

        $admins = User::role('super-admin')->whereNotNull('email')->get();
        foreach ($admins as $admin) {
            // Sent now, not through the queue: it must arrive even when the queue worker is down
            Mail::to($admin->email)->sendNow(new AdminDailySummaryMail($summary, $admin->sellerLocale() === 'en' ? 'en' : 'fr'));
        }
        $this->info("Sent to {$admins->count()} super-admin(s).");
        return self::SUCCESS;
    }

    /** Everything the email shows, for the day starting at $day. */
    public static function build(Carbon $day): array
    {
        $from = $day->copy()->startOfDay();
        $to = $day->copy()->endOfDay();
        $between = fn ($q, $col = 'created_at') => $q->whereBetween($col, [$from, $to]);

        // Needs action now
        $pending = Onlinestore::withoutGlobalScopes()->where('admin_status', Onlinestore::PENDING)->orderBy('created_at')->get(['id', 'name', 'city', 'created_at']);
        $paying = Onlinestore::withoutGlobalScopes()->where('admin_status', Onlinestore::APPROVED)
            ->where('subscription_status', '!=', Onlinestore::FREE)->whereNotNull('subscription_ends_at')->get();
        $ending = $overdue = $hidden = [];
        foreach ($paying as $s) {
            $stage = $s->subscriptionStage();
            $row = ['id' => $s->id, 'name' => $s->name, 'ends_at' => $s->subscription_ends_at->toDateString()];
            if ($stage === 'hidden') $hidden[] = $row;
            elseif ($stage === 'overdue') $overdue[] = $row;
            elseif ($s->subscription_ends_at->lte(now()->addDays(7))) $ending[] = $row;
        }
        $lowReviews = DB::table('reviews as r')->leftJoin('listings as l', 'l.id', '=', 'r.listing_id')->leftJoin('onlinestores as s', 's.id', '=', 'l.onlinestore_id')
            ->whereBetween('r.created_at', [$from, $to])->where('r.rating', '<=', 2)
            ->orderBy('r.created_at')->limit(10)->get(['r.id', 'r.rating', 'r.description', 'l.title as listing', 's.name as store'])
            ->map(fn ($r) => ['id' => $r->id, 'rating' => (int) $r->rating, 'text' => mb_strimwidth((string) $r->description, 0, 140, '…'), 'listing' => $r->listing, 'store' => $r->store])->all();

        // Yesterday
        $bookings = $between(DB::table('reservations'));
        $roleCount = fn ($role) => DB::table('users as u')->join('model_has_roles as mr', 'mr.model_id', '=', 'u.id')->join('roles', 'roles.id', '=', 'mr.role_id')
            ->where('roles.name', $role)->whereBetween('u.created_at', [$from, $to])->count();
        $payments = $between(DB::table('payments'))->where('payable_type', Onlinestore::class)->where('status', 'succeeded');

        $yesterday = [
            'bookings' => (clone $bookings)->count(),
            'booking_value' => (float) (clone $bookings)->where('status', '!=', 'canceled')->sum('total'),
            'cancellations' => $between(DB::table('reservations'), 'updated_at')->where('status', 'canceled')->count(),
            'new_customers' => $roleCount('customer'),
            'new_sellers' => $roleCount('seller'),
            'new_listings' => $between(DB::table('listings'))->whereNull('deleted_at')->count(),
            'payments' => (clone $payments)->count(),
            'payments_amount' => (float) (clone $payments)->sum('amount'),
        ];

        // Security (from the activity history)
        $failed = DB::table('activity_log as a')->leftJoin('users as u', 'u.id', '=', 'a.target_user_id')
            ->where('a.action', 'account.sign_in_failed')->whereBetween('a.created_at', [$from, $to])
            ->groupBy('a.target_user_id', 'u.name', 'u.email')->havingRaw('count(*) >= 5')
            ->selectRaw('a.target_user_id as id, u.name, u.email, count(*) as attempts, count(distinct a.ip) as ips')
            ->orderByDesc('attempts')->limit(10)->get()
            ->map(fn ($r) => ['id' => $r->id, 'name' => $r->name, 'email' => $r->email, 'attempts' => (int) $r->attempts, 'ips' => (int) $r->ips])->all();
        $blocked = DB::table('activity_log')->where('action', 'account.sign_in_blocked')->whereBetween('created_at', [$from, $to])->count();

        $receipts = DB::table('payment_receipts as r')->leftJoin('onlinestores as s', 's.id', '=', 'r.onlinestore_id')
            ->where('r.status', 'pending')->orderBy('r.created_at')->limit(20)->get(['r.id', 'r.amount', 'r.months', 's.id as store_id', 's.name'])
            ->map(fn ($r) => ['id' => $r->id, 'store_id' => $r->store_id, 'name' => $r->name, 'amount' => (float) $r->amount, 'months' => (int) $r->months])->all();

        // Companies whose documents wait for review (at least one document still pending)
        $toReview = DB::table('store_documents as d')->join('onlinestores as s', 's.id', '=', 'd.onlinestore_id')
            ->where('d.status', 'pending')->groupBy('s.id', 's.name')
            ->selectRaw('s.id, s.name, count(*) as documents, min(d.created_at) as since')->orderBy('since')->limit(20)->get()
            ->map(fn ($r) => ['id' => $r->id, 'name' => $r->name, 'documents' => (int) $r->documents, 'since' => substr((string) $r->since, 0, 10)])->all();

        // Problems reported by travellers, still open
        $reports = DB::table('reports as r')->leftJoin('onlinestores as s', 's.id', '=', 'r.onlinestore_id')
            ->where('r.status', 'open')->orderBy('r.created_at')->limit(20)->get(['r.id', 'r.reason', 'r.created_at', 's.id as store_id', 's.name'])
            ->map(fn ($r) => ['id' => $r->id, 'store_id' => $r->store_id, 'name' => $r->name, 'reason' => $r->reason, 'since' => substr((string) $r->created_at, 0, 10)])->all();

        // Online listings whose booking dates end within 14 days: nobody can book them after that
        // day (the companies get an email too, see listings:remind-dates)
        $datesEndingSoon = ListingDates::endingWithin(14)->take(20);
        $storeNames = DB::table('onlinestores')->whereIn('id', $datesEndingSoon->pluck('onlinestore_id')->filter()->unique())->pluck('name', 'id');
        $datesEnding = $datesEndingSoon->map(fn ($l) => [
            'id' => $l->id, 'title' => $l->title, 'store_id' => $l->onlinestore_id, 'store' => $storeNames[$l->onlinestore_id] ?? null,
            'enddate' => Carbon::parse($l->enddate)->toDateString(), 'days_left' => ListingDates::daysLeft($l),
        ])->values()->all();

        $action = [
            'reports' => $reports,
            'documents' => $toReview,
            'receipts' => $receipts,
            'pending' => $pending->map(fn ($s) => ['id' => $s->id, 'name' => $s->name, 'city' => $s->city, 'since' => $s->created_at?->toDateString()])->all(),
            'ending' => $ending, 'overdue' => $overdue, 'hidden' => $hidden, 'low_reviews' => $lowReviews,
            'dates_ending' => $datesEnding,
        ];
        // Emails and background tasks that failed (2026-12-03): booking confirmations, reminders...
        // are sent by the queue; when Mailgun or the worker failed, nobody knew.
        $failedJobs = collect();
        try {
            $failedJobs = DB::table('failed_jobs')->whereBetween('failed_at', [$from, $to])->get(['payload'])
                ->map(fn ($j) => class_basename((string) (json_decode($j->payload, true)['displayName'] ?? 'Unknown')))
                ->countBy()->sortDesc();
        } catch (\Throwable $e) {
            // no failed_jobs table: nothing to report
        }
        $waiting = 0;
        try {
            $waiting = (int) Queue::size();
        } catch (\Throwable $e) {
            // queue not reachable: reported as unknown (-1)
            $waiting = -1;
        }
        $system = [
            'failed_jobs' => $failedJobs->map(fn ($n, $name) => ['job' => $name, 'count' => (int) $n])->values()->all(),
            'failed_total' => (int) $failedJobs->sum(),
            // still waiting in the queue at summary time: a high number means the worker is stuck
            'queue_waiting' => $waiting,
            'queue_stuck' => $waiting < 0 || $waiting >= self::QUEUE_STUCK_AT,
            // when last night's database backup left the server (backup:offsite, 04:15)
            'backup' => OffsiteBackup::status(),
            // when photos and documents were last copied to the same bucket (backup:files, 04:45)
            'file_backup' => FileBackup::status(),
            // free space on the server and size of the log folder (flagged under 15% free)
            'disk' => ServerDisk::status(),
            // errors Laravel logged that day, most frequent kinds first (App\Support\ErrorDigest)
            'errors' => ErrorDigest::between($from, $to),
        ];

        $hasContent = collect($action)->contains(fn ($v) => count($v) > 0)
            || collect($yesterday)->contains(fn ($v) => $v > 0)
            || $failed || $blocked > 0
            || $system['failed_total'] > 0 || $system['queue_stuck']
            || $system['backup']['status'] === 'missing'
            || $system['file_backup']['status'] === 'missing'
            || $system['disk']['low']
            || $system['errors']['total'] > 0;

        return [
            'day' => $from->toDateString(),
            'action' => $action,
            'yesterday' => $yesterday,
            'security' => ['failed' => $failed, 'blocked' => $blocked],
            'system' => $system,
            'has_content' => $hasContent,
        ];
    }
}

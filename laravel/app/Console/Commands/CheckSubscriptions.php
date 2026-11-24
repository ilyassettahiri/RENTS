<?php

namespace App\Console\Commands;

use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Phase 3B, daily (routes/console.php): for every approved store that pays (not "free"), send the
 * subscription email that matches where it is in its month, once:
 *   7 days before the end -> remind_7, 1 day before -> remind_1,
 *   ended -> overdue (listings stay online for the grace days), grace over -> hidden.
 * Hiding itself needs no action here: the public pages read the dates (Onlinestore::
 * whereSubscriptionLive). subscription_notice / subscription_notice_for remember the last email
 * and the end date it was for, so a re-run sends nothing twice and a payment (new end date)
 * starts the sequence again. If the check missed days, only the latest email is sent.
 */
class CheckSubscriptions extends Command
{
    protected $signature = 'subscriptions:check {--dry-run : Show what would be sent, send and change nothing}';

    protected $description = 'Send subscription reminders / overdue / hidden emails to companies (once each)';

    private const ORDER = ['none' => 0, 'remind_7' => 1, 'remind_1' => 2, 'overdue' => 3, 'hidden' => 4];

    public function handle(): int
    {
        $dry = (bool) $this->option('dry-run');
        $sent = 0;

        $stores = Onlinestore::with('user')
            ->where('admin_status', Onlinestore::APPROVED)
            ->where('subscription_status', '!=', Onlinestore::FREE)
            ->whereNotNull('subscription_ends_at')
            ->get();

        foreach ($stores as $store) {
            $stage = $store->subscriptionStage();

            // Status follows the dates (shown in the admin screen and the store app)
            if (in_array($stage, ['overdue', 'hidden'], true) && $store->subscription_status !== 'past_due') {
                if (!$dry) {
                    $store->subscription_status = 'past_due';
                    $store->save();
                }
            }

            if ($stage === 'none') {
                continue;
            }
            $sameMonth = $store->subscription_notice_for && $store->subscription_notice_for->equalTo($store->subscription_ends_at);
            $already = $sameMonth ? (self::ORDER[$store->subscription_notice] ?? 0) : 0;
            if (self::ORDER[$stage] <= $already) {
                continue;
            }

            $to = $store->email ?: optional($store->user)->email;
            $this->line(sprintf('%s store #%d (%s): %s -> %s', $dry ? '[dry-run]' : 'send', $store->id, $store->name, $stage, $to ?: 'no email'));
            if ($dry) {
                continue;
            }
            if ($to) {
                try {
                    Mail::to($to)->send(new SubscriptionMail($store, $stage));
                    $sent++;
                } catch (\Throwable $e) {
                    Log::warning('Subscription mail failed', ['store' => $store->id, 'stage' => $stage, 'error' => $e->getMessage()]);
                    continue; // try again on the next run
                }
            }
            $store->subscription_notice = $stage;
            $store->subscription_notice_for = $store->subscription_ends_at;
            $store->save();
        }

        $this->info("Checked {$stores->count()} paying stores, sent {$sent} emails" . ($dry ? ' (dry run)' : ''));
        return self::SUCCESS;
    }
}

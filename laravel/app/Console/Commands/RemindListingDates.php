<?php

namespace App\Console\Commands;

use App\Mail\ListingDatesEndingMail;
use App\Models\ActivityLog;
use App\Models\Onlinestore;
use App\Support\Activity;
use App\Support\ListingDates;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Tells companies that the booking dates of their online listings are about to end ("Availability"
 * in the partner space, one year from creation by default): 14 days before, then 3 days before,
 * one email per company listing every listing concerned. After that date nobody can book the
 * listing. Each reminder is recorded in the activity history (listing.dates_reminder_sent) with
 * the end date, which is also how it is never sent twice; when the company moves the end date,
 * the reminders start again for the new date. Scheduled daily at 09:30 (routes/console.php).
 */
class RemindListingDates extends Command
{
    protected $signature = 'listings:remind-dates {--dry-run : list who would get a reminder, send nothing}';

    protected $description = 'Remind companies before the booking dates of their listings end';

    /** Days before the end date: first reminder, last reminder. */
    public const STEPS = [14, 3];

    public function handle(): int
    {
        $listings = ListingDates::endingWithin(self::STEPS[0]);

        // Reminders already sent for these listings, as "listing id|end date|step"
        $done = ActivityLog::query()
            ->where('action', 'listing.dates_reminder_sent')->where('subject_type', 'listing')
            ->whereIn('subject_id', $listings->pluck('id'))->where('created_at', '>=', now()->subDays(60))
            ->get(['subject_id', 'details'])
            ->mapWithKeys(fn ($a) => [$a->subject_id . '|' . ($a->details['enddate'] ?? '') . '|' . ($a->details['step'] ?? '') => true]);

        $due = $listings->map(function ($listing) use ($done) {
            $left = ListingDates::daysLeft($listing);
            // 3 days or less: the last reminder (also when the first one was never sent: first run, dates moved)
            $step = $left <= self::STEPS[1] ? self::STEPS[1] : self::STEPS[0];
            $end = Carbon::parse($listing->enddate)->toDateString();

            return isset($done["{$listing->id}|{$end}|{$step}"]) ? null : ['listing' => $listing, 'left' => $left, 'step' => $step, 'end' => $end];
        })->filter();

        $sent = 0;
        $stores = Onlinestore::withoutGlobalScopes()->with('user')
            ->whereIn('id', $due->map(fn ($d) => $d['listing']->onlinestore_id)->unique())->get()->keyBy('id');
        foreach ($due->groupBy(fn ($d) => $d['listing']->onlinestore_id) as $storeId => $rows) {
            $store = $stores->get($storeId);
            $to = $store ? ($store->email ?: optional($store->user)->email) : null;
            if (!$to) {
                continue;
            }
            $lang = $store->user && $store->user->sellerLocale() === 'en' ? 'en' : 'fr';
            $items = $rows->sortBy('end')->map(fn ($d) => [
                'id' => $d['listing']->id, 'title' => $d['listing']->title, 'enddate' => $d['end'], 'days_left' => $d['left'],
            ])->values()->all();

            if ($this->option('dry-run')) {
                $this->line("store #{$store->id}: " . collect($items)->map(fn ($i) => "listing #{$i['id']} ends {$i['enddate']} ({$i['days_left']} d)")->implode(', '));
                $sent++;
                continue;
            }
            try {
                Mail::to($to)->send(new ListingDatesEndingMail($store, $items, $lang));
                foreach ($rows as $d) {
                    Activity::log('listing.dates_reminder_sent', [
                        'subject_type' => 'listing', 'subject_id' => $d['listing']->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
                        'details' => ['title' => $d['listing']->title, 'enddate' => $d['end'], 'days_left' => $d['left'], 'step' => $d['step']],
                    ]);
                }
                $sent++;
            } catch (\Throwable $e) {
                Log::warning('Listing dates reminder failed', ['store' => $store->id, 'error' => $e->getMessage()]);
            }
        }

        $this->info(($this->option('dry-run') ? 'Would remind' : 'Reminded') . " {$sent} compan" . ($sent === 1 ? 'y' : 'ies')
            . " ({$due->count()} listing(s) due, {$listings->count()} ending within " . self::STEPS[0] . ' days).');

        return self::SUCCESS;
    }
}

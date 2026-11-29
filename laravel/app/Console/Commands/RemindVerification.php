<?php

namespace App\Console\Commands;

use App\Mail\VerificationReminderMail;
use App\Models\Onlinestore;
use App\Support\Activity;
use App\Support\StoreVerification;
use App\Support\SubscriptionSettings;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Reminds companies that haven't finished their verification (details or documents missing,
 * complete but not sent, or a refused document not replaced): 2, 5 and 10 days after they signed
 * up or last changed something, 3 reminders at most. Companies waiting for rents.ma's review,
 * verified ones and rents.ma's own stores get nothing. Each reminder is recorded in the activity
 * history (verification.reminder_sent), which is also how a reminder is never sent twice.
 * Switch: admin.rents.ma > Settings. Scheduled daily at 10:00 (routes/console.php).
 */
class RemindVerification extends Command
{
    protected $signature = 'verification:remind {--dry-run : list who would get a reminder, send nothing}';

    protected $description = 'Remind companies to finish their verification';

    /** Days after the last change for reminder 1, 2 and 3. */
    public const STEPS = [2, 5, 10];

    public function handle(): int
    {
        if (!SubscriptionSettings::get()->verificationReminders() && !$this->option('dry-run')) {
            $this->info('Verification reminders are switched off in Settings.');
            return self::SUCCESS;
        }

        $sent = 0;
        $stores = Onlinestore::withoutGlobalScopes()->with('user')->whereIn('admin_status', [Onlinestore::PENDING, Onlinestore::REJECTED, Onlinestore::APPROVED])->get();
        foreach ($stores as $store) {
            if (StoreVerification::exempt($store)) {
                continue;
            }
            $v = StoreVerification::state($store);
            if (!in_array($v['state'], ['incomplete', 'ready', 'changes_requested'], true)) {
                continue;
            }
            if (!$this->due($store)) {
                continue;
            }
            $to = $store->email ?: optional($store->user)->email;
            if (!$to) {
                continue;
            }
            $lang = $store->user && $store->user->sellerLocale() === 'en' ? 'en' : 'fr';
            $missing = $this->missing($v, $lang);

            if ($this->option('dry-run')) {
                $this->line("#{$store->id} {$store->name} ({$v['state']}): " . implode(', ', $missing));
                continue;
            }
            try {
                Mail::to($to)->send(new VerificationReminderMail($store, $v['state'], $missing, $lang));
                Activity::log('verification.reminder_sent', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
                    'details' => ['state' => $v['state'], 'missing' => count($missing)]]);
                $sent++;
            } catch (\Throwable $e) {
                Log::warning('Verification reminder failed', ['store' => $store->id, 'error' => $e->getMessage()]);
            }
        }
        $this->info("Sent {$sent} verification reminder(s).");
        return self::SUCCESS;
    }

    /** Is the next reminder due? Based on the company's last change and the reminders already sent. */
    private function due(Onlinestore $store): bool
    {
        $sentAt = DB::table('activity_log')->where('action', 'verification.reminder_sent')->where('store_id', $store->id)->orderBy('created_at')->pluck('created_at');
        if ($sentAt->count() >= count(self::STEPS)) {
            return false;
        }
        // The company's last change: store created, details saved, a document added or changed
        $lastChange = collect([
            $store->created_at,
            DB::table('store_business')->where('onlinestore_id', $store->id)->value('updated_at'),
            DB::table('store_documents')->where('onlinestore_id', $store->id)->max('updated_at'),
        ])->filter()->map(fn ($d) => Carbon::parse($d))->max();
        if (!$lastChange) {
            return false;
        }
        // Reminders sent since that change decide which step comes next
        $since = $sentAt->filter(fn ($d) => Carbon::parse($d)->gt($lastChange))->count();
        $step = min($since, count(self::STEPS) - 1);
        if ($sentAt->isNotEmpty() && Carbon::parse($sentAt->last())->gt(now()->subDay())) {
            return false; // never two on the same day
        }
        return $since < count(self::STEPS) && now()->gte($lastChange->copy()->addDays(self::STEPS[$step]));
    }

    /** What the company still has to do, in its language. */
    private function missing(array $v, string $lang): array
    {
        $fields = [
            'legal_name' => ['Legal company name', 'Raison sociale'], 'legal_form' => ['Legal form', 'Forme juridique'],
            'rc_number' => ['Commercial register (RC) number', 'Numéro du registre de commerce'], 'ice' => ['ICE number', 'Numéro ICE'],
            'tp_number' => ['Taxe professionnelle number', 'Numéro de taxe professionnelle'], 'manager_name' => ["Manager's name", 'Nom du gérant'],
            'manager_id_number' => ["Manager's ID number", 'Numéro de CIN ou passeport du gérant'],
        ];
        $i = $lang === 'fr' ? 1 : 0;
        $out = array_map(fn ($f) => $fields[$f][$i] ?? $f, $v['missing_fields']);
        foreach (array_merge($v['missing_documents'], $v['rejected_documents']) as $type) {
            $label = StoreVerification::DOCUMENTS[$type][$lang === 'fr' ? 'fr' : 'en'] ?? $type;
            $out[] = in_array($type, $v['rejected_documents'], true) ? $label . ($lang === 'fr' ? ' (à remplacer)' : ' (to replace)') : $label;
        }
        return array_values(array_unique($out));
    }
}

<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * The subscription terms of rents.ma: monthly price, free month, grace days and how to pay.
 * Saved from the admin dashboard (table platform_settings); anything not saved yet comes from
 * config/subscription.php. Read once per request (or per queued job: the instance is "scoped"),
 * so a change is used everywhere straight away: emails, store app, approval, which listings show.
 */
class SubscriptionSettings
{
    public const KEYS = ['price', 'trial_days', 'grace_days', 'payment_instructions_fr', 'payment_instructions_en', 'daily_summary', 'verification_reminders', 'rate_eur', 'rate_gbp', 'rate_usd'];

    /** Guide rates on rents.ma: how much 1 MAD is worth (prices are paid in MAD at pickup). */
    public const RATE_DEFAULTS = ['EUR' => 0.092, 'GBP' => 0.079, 'USD' => 0.1];

    private ?array $saved = null;

    public static function get(): self
    {
        return app(self::class);
    }

    public function price(): int
    {
        return (int) $this->value('price', config('subscription.price', 200));
    }

    public function trialDays(): int
    {
        return (int) $this->value('trial_days', config('subscription.trial_days', 30));
    }

    public function graceDays(): int
    {
        return (int) $this->value('grace_days', config('subscription.grace_days', 7));
    }

    /** Daily summary email to super-admins (admin:daily-summary). On unless switched off in Settings. */
    public function dailySummary(): bool
    {
        return (bool) $this->value('daily_summary', true);
    }

    /** Automatic reminders to companies that haven't finished verification (verification:remind). */
    public function verificationReminders(): bool
    {
        return (bool) $this->value('verification_reminders', true);
    }

    /** @return array{EUR: float, GBP: float, USD: float} */
    public function rates(): array
    {
        $out = [];
        foreach (self::RATE_DEFAULTS as $code => $default) {
            $out[$code] = (float) $this->value('rate_' . strtolower($code), $default);
        }
        return $out;
    }

    public function paymentInstructions(string $lang): string
    {
        $lang = $lang === 'fr' ? 'fr' : 'en';
        return (string) $this->value("payment_instructions_$lang", config("subscription.payment_instructions.$lang", ''));
    }

    /** Every value, plus when and by whom each saved one was last changed. */
    public function all(): array
    {
        $this->load();
        return [
            'price' => $this->price(),
            'trial_days' => $this->trialDays(),
            'grace_days' => $this->graceDays(),
            'payment_instructions' => ['fr' => $this->paymentInstructions('fr'), 'en' => $this->paymentInstructions('en')],
            'daily_summary' => $this->dailySummary(),
            'verification_reminders' => $this->verificationReminders(),
            'rates' => $this->rates(),
        ];
    }

    /** @param array<string,mixed> $values keys from KEYS */
    public function save(array $values, ?int $userId): void
    {
        $now = now();
        foreach ($values as $key => $value) {
            if (!in_array($key, self::KEYS, true)) {
                continue;
            }
            DB::table('platform_settings')->updateOrInsert(
                ['key' => $key],
                ['value' => json_encode($value, JSON_UNESCAPED_UNICODE), 'updated_by' => $userId, 'updated_at' => $now, 'created_at' => $now]
            );
        }
        $this->saved = null;
    }

    /** Last change: date and name of the super-admin, or null if nothing was saved yet. */
    public function lastChange(): ?array
    {
        try {
            $row = DB::table('platform_settings')->leftJoin('users', 'users.id', '=', 'platform_settings.updated_by')
                ->orderByDesc('platform_settings.updated_at')->first(['platform_settings.updated_at', 'users.name']);
        } catch (\Throwable $e) {
            return null;
        }
        return $row ? ['at' => \Illuminate\Support\Carbon::parse($row->updated_at)->toIso8601String(), 'by' => $row->name] : null;
    }

    private function value(string $key, mixed $default): mixed
    {
        $this->load();
        return array_key_exists($key, $this->saved) ? $this->saved[$key] : $default;
    }

    private function load(): void
    {
        if ($this->saved !== null) {
            return;
        }
        try {
            $this->saved = DB::table('platform_settings')->pluck('value', 'key')
                ->map(fn ($v) => json_decode($v, true))->all();
        } catch (\Throwable $e) {
            // Table not created yet (code deployed before the migration): use the config file
            Log::warning('platform_settings unreadable, using config/subscription.php: ' . $e->getMessage());
            $this->saved = [];
        }
    }
}

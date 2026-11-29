<?php

namespace App\Support;

use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Support\Facades\Log;

/**
 * Writes the activity history (admin.rents.ma > Activity). Never breaks the action being
 * recorded: a failure is only logged. Who did it comes from the signed-in account (or $actor);
 * nobody signed in (console, queue, guest checkout) is recorded as "system" / guest.
 */
class Activity
{
    /** Fields never copied into details (personal or secret data). */
    public const SECRET_FIELDS = ['password', 'remember_token', 'cin_passport', 'patente_number', 'legal_document', 'last_login_ip'];

    /** Fields whose old -> new values are kept (statuses, dates, prices); others only by name. */
    public const VALUE_FIELDS = ['status', 'admin_status', 'subscription_status', 'payment_status', 'subscription_ends_at', 'price', 'total', 'reservationstart', 'reservationsend', 'rating'];

    private static bool $paused = false;

    /** Run $fn without recording (bulk jobs, tests). */
    public static function quietly(callable $fn)
    {
        $was = self::$paused;
        self::$paused = true;
        try {
            return $fn();
        } finally {
            self::$paused = $was;
        }
    }

    public static function log(string $action, array $attributes = [], ?User $actor = null): void
    {
        if (self::$paused) {
            return;
        }
        try {
            $actor ??= auth('sanctum')->user() ?? auth()->user();
            $role = null;
            if ($actor instanceof User) {
                $role = $actor->hasRole('super-admin') ? 'super-admin' : ($actor->hasRole('seller') ? 'seller' : ($actor->hasRole('customer') ? 'customer' : null));
            }
            ActivityLog::create([
                'user_id' => $actor?->id,
                'actor_role' => $attributes['actor_role'] ?? $role ?? ($actor ? null : 'system'),
                'action' => $action,
                'subject_type' => $attributes['subject_type'] ?? null,
                'subject_id' => $attributes['subject_id'] ?? null,
                'store_id' => $attributes['store_id'] ?? null,
                'target_user_id' => $attributes['target_user_id'] ?? null,
                'details' => self::clean($attributes['details'] ?? null),
                // No IP for cron / queue jobs (there is no visitor); web requests and tests have one
                'ip' => app()->runningInConsole() && !app()->runningUnitTests() ? null : request()->ip(),
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('Activity log failed: ' . $e->getMessage(), ['action' => $action]);
        }
    }

    /** What changed on a saved model: field names, and old -> new for status-like fields. */
    public static function changes(\Illuminate\Database\Eloquent\Model $model): array
    {
        $changed = array_diff(array_keys($model->getChanges()), ['updated_at', 'created_at']);
        $out = ['fields' => array_values(array_diff($changed, self::SECRET_FIELDS))];
        foreach (array_intersect($changed, self::VALUE_FIELDS) as $field) {
            $old = $model->getOriginal($field);
            $new = $model->getAttribute($field);
            $out['values'][$field] = [self::scalar($old), self::scalar($new)];
        }
        if (array_intersect($changed, self::SECRET_FIELDS)) {
            $out['private_fields_changed'] = true; // e.g. password: only the fact, never the value
        }
        return $out;
    }

    private static function scalar($v)
    {
        if ($v instanceof \DateTimeInterface) {
            return $v->format('Y-m-d H:i');
        }
        return is_scalar($v) || $v === null ? $v : (string) $v;
    }

    private static function clean(?array $details): ?array
    {
        if (!$details) {
            return null;
        }
        foreach (self::SECRET_FIELDS as $f) {
            unset($details[$f]);
        }
        return $details;
    }
}

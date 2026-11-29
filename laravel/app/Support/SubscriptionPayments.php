<?php

namespace App\Support;

use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Records a subscription payment: extends the paid month from its current end (or from today if
 * it has ended), creates the payment and emails the company its receipt. Used by "Record payment"
 * and by confirming a company's receipt (admin dashboard).
 */
class SubscriptionPayments
{
    /** @param array{amount: float|int|string, months: int, method: string, reference?: ?string} $data */
    public static function record(Onlinestore $store, array $data, User $actor): Payment
    {
        $payment = DB::transaction(function () use ($store, $data, $actor) {
            $from = $store->subscription_ends_at && $store->subscription_ends_at->isFuture()
                ? $store->subscription_ends_at->copy()
                : now();
            $store->subscription_ends_at = $from->addMonthsNoOverflow((int) $data['months'])->endOfDay();
            $store->subscription_status = 'active';
            $store->save();

            $owner = $store->user;
            return Payment::create([
                'user_id' => $owner?->id ?? $actor->id, // the company paying
                'seller_id' => null,                    // received by rents.ma
                'onlinestore_id' => $store->id,
                'transaction_id' => $data['reference'] ?? null,
                'payment_method' => $data['method'],
                'name' => $store->name,
                'email' => $store->email ?: $owner?->email,
                'amount' => $data['amount'],
                'fee_amount' => 0,
                'net_amount' => $data['amount'],
                'currency' => 'MAD',
                'status' => 'succeeded',
                'admin_status' => 'approved',
                'payable_type' => Onlinestore::class,
                'payable_id' => $store->id,
            ]);
        });

        $to = $store->email ?: optional($store->user)->email;
        if ($to) {
            try {
                Mail::to($to)->send(new SubscriptionMail($store->fresh(), 'paid', $payment));
            } catch (\Throwable $e) {
                Log::warning('Subscription payment mail failed', ['store' => $store->id, 'error' => $e->getMessage()]);
            }
        }

        return $payment;
    }
}

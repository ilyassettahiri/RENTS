<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PaymentReceiptController;
use App\Http\Controllers\Controller;
use App\Mail\CompanyMessageMail;
use App\Models\Onlinestore;
use App\Models\PaymentReceipt;
use App\Support\Activity;
use App\Support\SubscriptionPayments;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Payments to confirm (admin dashboard > Payments), super-admin only:
 *   GET  admin/payment-receipts?status=pending|confirmed|rejected&store=
 *   POST admin/payment-receipts/{id}/confirm   {amount?, months?}  records the payment, extends the month, emails the receipt
 *   POST admin/payment-receipts/{id}/reject    {reason}            emails the company why
 */
class AdminPaymentReceiptController extends Controller
{
    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    public function index(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate(['status' => 'nullable|in:pending,confirmed,rejected', 'store' => 'nullable|integer']);
        $rows = PaymentReceipt::query()
            ->when($f['status'] ?? 'pending', fn ($q, $v) => $q->where('status', $v))
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('onlinestore_id', $v))
            ->orderBy('status')->orderByDesc('created_at')->limit(100)->get();
        return response()->json([
            'data' => $rows->map(fn ($r) => PaymentReceiptController::present($r, true))->values(),
            'meta' => ['pending' => PaymentReceipt::where('status', 'pending')->count()],
        ]);
    }

    public function confirm(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $receipt = PaymentReceipt::findOrFail($id);
        if ($receipt->status !== 'pending') {
            return response()->json(['message' => 'This receipt was already handled.'], 422);
        }
        $data = $request->validate([
            'amount' => 'nullable|numeric|min:1|max:100000',
            'months' => 'nullable|integer|min:1|max:12',
        ]);
        $store = Onlinestore::withoutGlobalScopes()->with('user')->findOrFail($receipt->onlinestore_id);
        if ($store->subscription_status === Onlinestore::FREE) {
            return response()->json(['message' => 'This store is free: it has no subscription to pay.'], 422);
        }
        // The same reference can't be recorded twice
        if ($receipt->reference && DB::table('payments')->where('transaction_id', $receipt->reference)->exists()) {
            return response()->json(['message' => 'A payment with this reference is already recorded.'], 422);
        }

        $payment = DB::transaction(function () use ($receipt, $store, $data, $request) {
            $payment = SubscriptionPayments::record($store, [
                'amount' => $data['amount'] ?? $receipt->amount,
                'months' => $data['months'] ?? $receipt->months,
                'method' => $receipt->method,
                'reference' => $receipt->reference,
            ], $request->user());
            $receipt->forceFill(['status' => 'confirmed', 'payment_id' => $payment->id, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()])->save();
            return $payment;
        });
        Activity::log('payment.receipt_confirmed', ['subject_type' => 'payment', 'subject_id' => $receipt->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
            'details' => ['amount' => (float) $payment->amount, 'months' => (int) ($data['months'] ?? $receipt->months)]]);

        return response()->json(['data' => PaymentReceiptController::present($receipt->fresh(), true) + ['payment_id' => (string) $payment->id]]);
    }

    public function reject(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $receipt = PaymentReceipt::findOrFail($id);
        if ($receipt->status !== 'pending') {
            return response()->json(['message' => 'This receipt was already handled.'], 422);
        }
        $data = $request->validate(['reason' => 'required|string|min:5|max:1000']);
        $reason = trim(strip_tags($data['reason']));
        $receipt->forceFill(['status' => 'rejected', 'rejection_reason' => $reason, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()])->save();
        $store = Onlinestore::withoutGlobalScopes()->with('user')->find($receipt->onlinestore_id);
        Activity::log('payment.receipt_rejected', ['subject_type' => 'payment', 'subject_id' => $receipt->id, 'store_id' => $store?->id, 'target_user_id' => $store?->user_id, 'details' => ['reason' => $reason]]);

        try {
            $to = $store ? ($store->email ?: optional($store->user)->email) : null;
            if ($to) {
                $lang = $store->user && $store->user->sellerLocale() === 'en' ? 'en' : 'fr';
                $amount = number_format((float) $receipt->amount, 0, ',', ' ');
                $subject = $lang === 'fr' ? 'Paiement non confirmé' : 'Payment not confirmed';
                $text = $lang === 'fr'
                    ? "Bonjour,\n\nNous n'avons pas pu confirmer votre paiement de {$amount} DH.\n\nMotif : {$reason}\n\nVous pouvez envoyer un nouveau justificatif dans votre espace loueur (Boutique > Abonnement) : https://accounts.rents.ma/store/subscription"
                    : "Hello,\n\nWe could not confirm your payment of {$amount} DH.\n\nReason: {$reason}\n\nYou can send a new receipt in your partner portal (Store > Subscription): https://accounts.rents.ma/store/subscription";
                Mail::to($to)->send(new CompanyMessageMail($store, $subject, $text, $lang));
            }
        } catch (\Throwable $e) {
            Log::warning('Receipt refusal mail failed', ['receipt' => $receipt->id, 'error' => $e->getMessage()]);
        }

        return response()->json(['data' => PaymentReceiptController::present($receipt->fresh(), true)]);
    }
}

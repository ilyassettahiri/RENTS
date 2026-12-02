<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Mail\AdminNoticeMail;
use App\Models\Onlinestore;
use App\Models\PaymentReceipt;
use App\Models\User;
use App\Support\Activity;
use App\Support\StoreVerification;
use App\Support\SubscriptionSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * A company declares its subscription payment (partner portal > Subscription > "I've paid"):
 *   GET  my-subscription/receipts            its receipts and their status
 *   POST my-subscription/receipts            {amount, months, method, reference?, paid_on?, file}
 *   GET  payment-receipts/{id}/file          the receipt file: owner or super-admin only
 * The rents.ma team is emailed and confirms or refuses it (AdminPaymentReceiptController).
 */
class PaymentReceiptController extends Controller
{
    private function ownStore(Request $request): ?Onlinestore
    {
        return $request->user() ? Onlinestore::withoutGlobalScopes()->where('user_id', $request->user()->id)->first() : null;
    }

    public function index(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'You have no store yet.'], 404);
        }
        return response()->json(['data' => PaymentReceipt::where('onlinestore_id', $store->id)->latest()->limit(20)->get()->map(fn ($r) => self::present($r))->values()]);
    }

    public function store(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'You have no store yet.'], 404);
        }
        if ($store->subscription_status === Onlinestore::FREE) {
            return response()->json(['message' => 'Your store is free: there is nothing to pay.'], 422);
        }
        if (!in_array($store->admin_status, [Onlinestore::APPROVED, Onlinestore::SUSPENDED], true)) {
            return response()->json(['message' => 'Your store must be approved before you pay the subscription.'], 422);
        }
        $data = $request->validate([
            'amount' => 'required|numeric|min:1|max:100000',
            'months' => 'required|integer|min:1|max:12',
            'method' => 'required|in:bank_transfer,cash',
            'reference' => 'nullable|string|max:100',
            'paid_on' => 'nullable|date|before_or_equal:today',
            // A transfer needs its receipt; for cash it is optional
            'file' => ($request->input('method') === 'bank_transfer' ? 'required' : 'nullable') . '|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
        ], ['file.required' => 'Attach the receipt of your bank transfer.']);
        if (PaymentReceipt::where('onlinestore_id', $store->id)->where('status', 'pending')->count() >= 3) {
            return response()->json(['message' => 'You already have receipts waiting: rents.ma is checking them.'], 422);
        }

        $file = $request->file('file');
        $path = null;
        if ($file) {
            $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
            $path = 'private/payment-receipts/' . $store->id . '/' . Str::random(32) . '.' . $ext;
            // Not saved: say so instead of recording a receipt whose file is missing
            try {
                $saved = (bool) Storage::disk(StoreVerification::disk())->put($path, file_get_contents($file->getRealPath()), 'private');
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('Payment receipt not saved', ['path' => $path, 'error' => $e->getMessage()]);
                $saved = false;
            }
            if (!$saved) {
                return response()->json(['message' => 'Your file could not be saved right now. Please try again in a few minutes.'], 503);
            }
        }
        $receipt = PaymentReceipt::create([
            'onlinestore_id' => $store->id, 'amount' => $data['amount'], 'months' => $data['months'], 'method' => $data['method'],
            'reference' => isset($data['reference']) ? trim(strip_tags($data['reference'])) : null, 'paid_on' => $data['paid_on'] ?? null,
            'path' => $path, 'original_name' => $file ? mb_substr($file->getClientOriginalName(), 0, 191) : null,
            'mime' => $file?->getMimeType(), 'size' => $file?->getSize(), 'status' => 'pending', 'submitted_by' => $request->user()->id,
        ]);
        Activity::log('payment.receipt_sent', ['subject_type' => 'payment', 'subject_id' => $receipt->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
            'details' => ['amount' => (float) $receipt->amount, 'months' => $receipt->months, 'method' => $receipt->method]]);

        try {
            $text = "{$store->name} a déclaré un paiement de " . number_format((float) $receipt->amount, 0, ',', ' ') . " DH pour {$receipt->months} mois ("
                . ($receipt->method === 'cash' ? 'espèces' : 'virement') . ($receipt->reference ? ", réf. {$receipt->reference}" : '') . ").\nVérifiez la réception puis confirmez-le pour prolonger son abonnement.";
            foreach (User::role('super-admin')->whereNotNull('email')->get() as $admin) {
                Mail::to($admin->email)->send(new AdminNoticeMail('Paiement à confirmer : ' . $store->name, $text, 'https://admin.rents.ma/dashboard/payments/'));
            }
        } catch (\Throwable $e) {
            Log::warning('Receipt notice failed', ['store' => $store->id, 'error' => $e->getMessage()]);
        }

        return response()->json(['data' => self::present($receipt)], 201);
    }

    public function file(Request $request, $id)
    {
        $user = $request->user();
        $r = PaymentReceipt::find($id);
        if (!$r || !$user || !$r->path) {
            return response()->json(['message' => 'Receipt not found.'], 404);
        }
        $owner = Onlinestore::withoutGlobalScopes()->where('id', $r->onlinestore_id)->value('user_id');
        if ((int) $owner !== (int) $user->id && !$user->hasRole('super-admin')) {
            return response()->json(['message' => 'Receipt not found.'], 404);
        }
        $disk = Storage::disk(StoreVerification::disk());
        if (!$disk->exists($r->path)) {
            return response()->json(['message' => 'The file is missing.'], 404);
        }
        return response($disk->get($r->path), 200, [
            'Content-Type' => $r->mime ?: 'application/octet-stream',
            'Content-Disposition' => 'inline; filename="' . preg_replace('/[^A-Za-z0-9._-]/', '_', $r->original_name ?: 'receipt') . '"',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public static function present(PaymentReceipt $r, bool $withStore = false): array
    {
        $out = [
            'id' => (string) $r->id,
            'amount' => (float) $r->amount,
            'months' => (int) $r->months,
            'method' => $r->method,
            'reference' => $r->reference,
            'paid_on' => $r->paid_on?->toDateString(),
            'has_file' => (bool) $r->path,
            'file_name' => $r->original_name,
            'status' => $r->status,
            'rejection_reason' => $r->rejection_reason,
            'created_at' => $r->created_at?->toIso8601String(),
            'reviewed_at' => $r->reviewed_at?->toIso8601String(),
            'expected_amount' => SubscriptionSettings::get()->price() * (int) $r->months,
        ];
        if ($withStore) {
            $s = Onlinestore::withoutGlobalScopes()->find($r->onlinestore_id, ['id', 'name', 'subscription_status', 'subscription_ends_at', 'admin_status']);
            $out['store'] = $s ? ['id' => (string) $s->id, 'name' => $s->name, 'subscription_status' => $s->subscription_status, 'subscription_ends_at' => $s->subscription_ends_at?->toIso8601String()] : null;
        }
        return $out;
    }
}

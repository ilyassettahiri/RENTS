<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Mail\StoreReviewMail;
use App\Mail\SubscriptionMail;
use App\Models\Payment;
use App\Models\Onlinestore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Phase 3A: the super-admin reviews companies before their listings appear on rents.ma.
 *   GET  admin/stores?status=pending_review   list (all statuses without ?status)
 *   POST admin/stores/{id}/approve            approved; first approval starts the free month
 *   POST admin/stores/{id}/reject   {reason}  rejected; the company can update and resubmit
 *   POST admin/stores/{id}/suspend  {reason}  suspended; listings hidden, bookings kept
 * Each decision emails the company in its language (StoreReviewMail).
 *
 * Phase 3B:
 *   POST admin/stores/{id}/payments {amount, method, reference?, months}  record a payment
 *        (bank transfer / cash); extends the paid month, emails the company (SubscriptionMail).
 */
class StoreApprovalController extends Controller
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

        $statuses = [Onlinestore::PENDING, Onlinestore::APPROVED, Onlinestore::REJECTED, Onlinestore::SUSPENDED];
        $request->validate(['status' => 'nullable|in:' . implode(',', $statuses)]);

        $stores = Onlinestore::with(['user:id,name,first_name,last_name,email,phone_number,created_at,status,last_login_at',
                'payments' => fn ($q) => $q->latest()->limit(50)])
            ->when($request->filled('status'), fn ($q) => $q->where('admin_status', $request->input('status')))
            // waiting applications first, then newest
            ->orderByRaw("admin_status = ? desc", [Onlinestore::PENDING])
            ->orderByDesc('created_at')
            ->get();

        $listingCounts = DB::table('listings')->whereNull('deleted_at')
            ->whereIn('onlinestore_id', $stores->pluck('id'))
            ->selectRaw('onlinestore_id, count(*) as total')
            ->groupBy('onlinestore_id')->pluck('total', 'onlinestore_id');

        // Verification summary per store, in two queries whatever the number of stores
        $required = array_keys(array_filter(\App\Support\StoreVerification::DOCUMENTS, fn ($d) => $d['required']));
        $docsByStore = DB::table('store_documents')->whereIn('onlinestore_id', $stores->pluck('id'))->orderByDesc('id')->get(['onlinestore_id', 'type', 'status'])
            ->groupBy('onlinestore_id')->map(fn ($rows) => $rows->unique('type')->pluck('status', 'type'));
        $businessByStore = DB::table('store_business')->whereIn('onlinestore_id', $stores->pluck('id'))->get(['onlinestore_id', 'submitted_at', 'verified_at', 'legal_name'])->keyBy('onlinestore_id');
        $verification = function (Onlinestore $s) use ($required, $docsByStore, $businessByStore) {
            $docs = $docsByStore[$s->id] ?? collect();
            $b = $businessByStore[$s->id] ?? null;
            $approved = collect($required)->filter(fn ($t) => ($docs[$t] ?? null) === 'approved')->count();
            $uploaded = collect($required)->filter(fn ($t) => isset($docs[$t]))->count();
            $rejected = $docs->filter(fn ($st) => $st === 'rejected')->count();
            return [
                'exempt' => \App\Support\StoreVerification::exempt($s),
                'verified' => (bool) $b?->verified_at,
                'submitted' => (bool) $b?->submitted_at,
                'legal_name' => $b?->legal_name,
                'required' => count($required), 'uploaded' => $uploaded, 'approved' => $approved, 'rejected' => $rejected,
                'to_review' => $docs->filter(fn ($st) => $st === 'pending')->count(),
            ];
        };

        return response()->json([
            'data' => $stores->map(fn (Onlinestore $s) => [
                'type' => 'stores',
                'id' => (string) $s->id,
                'attributes' => [
                    'name' => $s->name,
                    'url' => $s->url,
                    'category' => $s->category,
                    'city' => $s->city,
                    'address' => $s->address,
                    'phone' => $s->phone,
                    'email' => $s->email,
                    'patente_number' => $s->patente_number,
                    'legal_document' => $s->legal_document,
                    'cin_passport' => $s->cin_passport,
                    'description' => $s->description,
                    'admin_status' => $s->admin_status,
                    'rejection_reason' => $s->rejection_reason,
                    'approved_at' => $s->approved_at?->toIso8601String(),
                    'subscription_status' => $s->subscription_status,
                    'subscription_ends_at' => $s->subscription_ends_at?->toIso8601String(),
                    'subscription_stage' => $s->subscriptionStage(),
                    'hidden_from' => $s->subscription_status === Onlinestore::FREE ? null : $s->hiddenFrom()?->toIso8601String(),
                    'payments' => $s->payments->take(5)->map(fn ($p) => [
                        'id' => (string) $p->id,
                        'amount' => (float) $p->amount,
                        'method' => $p->payment_method,
                        'reference' => $p->transaction_id,
                        'created_at' => $p->created_at?->toIso8601String(),
                    ])->values(),
                    'listings_count' => (int) ($listingCounts[$s->id] ?? 0),
                    'verification' => $verification($s),
                    'created_at' => $s->created_at?->toIso8601String(),
                    'owner' => $s->user ? [
                        'id' => (string) $s->user->id,
                        'name' => trim($s->user->first_name . ' ' . $s->user->last_name) ?: $s->user->name,
                        'email' => $s->user->email,
                        'phone' => $s->user->phone_number,
                        'since' => $s->user->created_at?->toIso8601String(),
                        'blocked' => $s->user->isBlocked(),
                        'last_login_at' => $s->user->last_login_at?->toIso8601String(),
                    ] : null,
                ],
            ])->values(),
            'meta' => ['pending' => Onlinestore::where('admin_status', Onlinestore::PENDING)->count()],
        ]);
    }

    public function approve(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        // Verified businesses only: the required documents must be approved first (the owner's own
        // free stores are exempt, and so are stores approved before this rule, when reinstated)
        $candidate = Onlinestore::withoutGlobalScopes()->find($id);
        if ($candidate && !$candidate->approved_at && !\App\Support\StoreVerification::exempt($candidate)) {
            $v = \App\Support\StoreVerification::state($candidate);
            if ($v['state'] !== 'verified') {
                return response()->json([
                    'message' => 'Approve the company documents first: this store is not verified yet.',
                    'errors' => ['verification' => ['Missing or not approved: ' . implode(', ', array_merge($v['missing_fields'], $v['missing_documents'], $v['rejected_documents'])) ?: 'documents to review']],
                ] + $v, 422);
            }
        }
        $store = Onlinestore::findOrFail($id);

        $store->admin_status = Onlinestore::APPROVED;
        $store->is_verified = true;
        $store->rejection_reason = null;
        // First approval starts the free month. Re-approving after a suspension keeps the dates.
        if (!$store->approved_at) {
            $store->approved_at = now();
            if ($store->subscription_status !== 'free' || !$store->subscription_ends_at) {
                $store->subscription_status = 'trial';
                $store->subscription_ends_at = now()->addDays(\App\Support\SubscriptionSettings::get()->trialDays())->endOfDay();
            }
        }
        $store->save();

        $this->notifyStore($store, 'approved');

        return response()->json(['data' => ['type' => 'stores', 'id' => (string) $store->id, 'attributes' => [
            'admin_status' => $store->admin_status,
            'subscription_status' => $store->subscription_status,
            'subscription_ends_at' => $store->subscription_ends_at?->toIso8601String(),
        ]]]);
    }

    public function reject(Request $request, $id)
    {
        return $this->decide($request, $id, Onlinestore::REJECTED);
    }

    public function suspend(Request $request, $id)
    {
        return $this->decide($request, $id, Onlinestore::SUSPENDED);
    }

    private function decide(Request $request, $id, string $status)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $data = $request->validate(['reason' => 'required|string|min:5|max:1000']);
        $store = Onlinestore::findOrFail($id);

        $store->admin_status = $status;
        $store->rejection_reason = trim($data['reason']);
        $store->save();

        $this->notifyStore($store, $status);

        return response()->json(['data' => ['type' => 'stores', 'id' => (string) $store->id, 'attributes' => [
            'admin_status' => $store->admin_status,
            'rejection_reason' => $store->rejection_reason,
        ]]]);
    }

    /**
     * Record a subscription payment received by bank transfer or in cash. The paid month starts
     * from the current end date when it is still ahead (paying early never loses days), else from
     * today. Hidden listings come back at once (the public filters read the dates).
     */
    public function recordPayment(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $data = $request->validate([
            'amount' => 'required|numeric|min:1|max:100000',
            'method' => 'required|in:bank_transfer,cash',
            'reference' => 'nullable|string|max:100|unique:payments,transaction_id',
            'months' => 'required|integer|min:1|max:12',
        ], [
            'reference.unique' => 'A payment with this reference is already recorded.',
        ]);
        $store = Onlinestore::with('user')->findOrFail($id);

        if ($store->subscription_status === Onlinestore::FREE) {
            return response()->json(['message' => 'This store is free: it has no subscription to pay.'], 422);
        }
        if (!$store->isApproved() && $store->admin_status !== Onlinestore::SUSPENDED) {
            return response()->json(['message' => 'Approve the store before recording a payment.'], 422);
        }

        $payment = DB::transaction(function () use ($store, $data, $request) {
            $from = $store->subscription_ends_at && $store->subscription_ends_at->isFuture()
                ? $store->subscription_ends_at->copy()
                : now();
            $store->subscription_ends_at = $from->addMonthsNoOverflow((int) $data['months'])->endOfDay();
            $store->subscription_status = 'active';
            $store->save();

            $owner = $store->user;
            return Payment::create([
                'user_id' => $owner?->id ?? $request->user()->id, // the company paying
                'seller_id' => null,                               // received by rents.ma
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

        return response()->json(['data' => ['type' => 'stores', 'id' => (string) $store->id, 'attributes' => [
            'subscription_status' => $store->subscription_status,
            'subscription_ends_at' => $store->subscription_ends_at?->toIso8601String(),
            'payment_id' => (string) $payment->id,
        ]]], 201);
    }

    /**
     * POST admin/stores/{id}/remind: send the company its subscription reminder now (admin
     * dashboard). Before the end: "your subscription ends on <date>"; after: the payment-due or
     * listings-hidden email, matching where the store is.
     */
    public function remind(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $store = Onlinestore::with('user')->findOrFail($id);
        if ($store->subscription_status === Onlinestore::FREE || !$store->subscription_ends_at) {
            return response()->json(['message' => 'This store is free: it has no subscription to remind about.'], 422);
        }
        if (!$store->isApproved()) {
            return response()->json(['message' => 'Only approved stores can be reminded.'], 422);
        }
        $to = $store->email ?: optional($store->user)->email;
        if (!$to) {
            return response()->json(['message' => 'This store has no email address.'], 422);
        }

        $stage = $store->subscriptionStage();
        $event = in_array($stage, ['overdue', 'hidden'], true) ? $stage : 'remind';
        Mail::to($to)->send(new SubscriptionMail($store, $event));
        \App\Support\Activity::log('store.reminder_sent', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id, 'details' => ['email' => $event, 'to' => $to]]);

        return response()->json(['data' => ['type' => 'stores', 'id' => (string) $store->id, 'attributes' => [
            'reminder' => $event,
            'sent_to' => $to,
        ]]]);
    }

    /** A message from the rents.ma team to the company (admin dashboard > company page). */
    public function message(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $store = Onlinestore::with('user')->findOrFail($id);
        $data = $request->validate([
            'subject' => 'required|string|max:150',
            'message' => 'required|string|max:5000',
            'lang' => 'nullable|in:fr,en',
        ]);
        $to = $store->email ?: optional($store->user)->email;
        if (!$to) {
            return response()->json(['message' => 'This store has no email address.'], 422);
        }

        $clean = fn ($v) => trim(strip_tags($v));
        $subject = $clean($data['subject']);
        $text = $clean($data['message']);
        if ($subject === '' || $text === '') {
            return response()->json(['message' => 'The subject and the message cannot be empty.', 'errors' => ['message' => ['The message cannot be empty.']]], 422);
        }
        $lang = $data['lang'] ?? ($store->user ? $store->user->sellerLocale() : 'fr');
        Mail::to($to)->send(new \App\Mail\CompanyMessageMail($store, $subject, $text, $lang === 'en' ? 'en' : 'fr'));
        // The subject only: message text is not kept in the history
        \App\Support\Activity::log('store.message_sent', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id, 'details' => ['subject' => $subject, 'to' => $to]]);

        return response()->json(['data' => ['type' => 'stores', 'id' => (string) $store->id, 'attributes' => ['sent_to' => $to]]]);
    }

    private function notifyStore(Onlinestore $store, string $event): void
    {
        $to = $store->email ?: optional($store->user)->email;
        if (!$to) {
            return;
        }
        try {
            Mail::to($to)->send(new StoreReviewMail($store, $event));
        } catch (\Throwable $e) {
            // The decision is saved either way; a mail problem must not undo it.
            Log::warning('Store review mail failed', ['store' => $store->id, 'event' => $event, 'error' => $e->getMessage()]);
        }
    }
}

<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Mail\StoreReviewMail;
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

        $stores = Onlinestore::with('user:id,name,first_name,last_name,email,phone_number,created_at')
            ->when($request->filled('status'), fn ($q) => $q->where('admin_status', $request->input('status')))
            // waiting applications first, then newest
            ->orderByRaw("admin_status = ? desc", [Onlinestore::PENDING])
            ->orderByDesc('created_at')
            ->get();

        $listingCounts = DB::table('listings')->whereNull('deleted_at')
            ->whereIn('onlinestore_id', $stores->pluck('id'))
            ->selectRaw('onlinestore_id, count(*) as total')
            ->groupBy('onlinestore_id')->pluck('total', 'onlinestore_id');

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
                    'listings_count' => (int) ($listingCounts[$s->id] ?? 0),
                    'created_at' => $s->created_at?->toIso8601String(),
                    'owner' => $s->user ? [
                        'id' => (string) $s->user->id,
                        'name' => trim($s->user->first_name . ' ' . $s->user->last_name) ?: $s->user->name,
                        'email' => $s->user->email,
                        'phone' => $s->user->phone_number,
                        'since' => $s->user->created_at?->toIso8601String(),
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
        $store = Onlinestore::findOrFail($id);

        $store->admin_status = Onlinestore::APPROVED;
        $store->is_verified = true;
        $store->rejection_reason = null;
        // First approval starts the free month. Re-approving after a suspension keeps the dates.
        if (!$store->approved_at) {
            $store->approved_at = now();
            if ($store->subscription_status !== 'free' || !$store->subscription_ends_at) {
                $store->subscription_status = 'trial';
                $store->subscription_ends_at = now()->addDays(Onlinestore::TRIAL_DAYS)->endOfDay();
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

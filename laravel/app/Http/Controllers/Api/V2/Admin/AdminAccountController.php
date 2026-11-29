<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Mail\AccountStatusMail;
use App\Models\Onlinestore;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Account control for the admin dashboard (admin.rents.ma), super-admin only:
 *   POST admin/users/{id}/suspend     {reason, notify?}  block a customer or seller
 *   POST admin/users/{id}/reactivate  {notify?}          give access back
 * A suspended account is signed out everywhere (its tokens are deleted), can't sign in again and
 * its tokens are refused (AppServiceProvider). A seller's approved store is suspended with it, so
 * its listings leave rents.ma; reactivating reinstates that store. Super-admins can't be suspended
 * here (no locking yourself out).
 */
class AdminAccountController extends Controller
{
    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    public function suspend(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $user = User::findOrFail($id);
        if ($user->hasRole('super-admin')) {
            return response()->json(['message' => 'A super-admin account cannot be suspended from the dashboard.'], 422);
        }
        $data = $request->validate([
            'reason' => 'required|string|min:5|max:1000',
            'notify' => 'nullable|boolean',
        ]);
        $reason = trim(strip_tags($data['reason']));

        $storeSuspended = false;
        DB::transaction(function () use ($user, $reason, &$storeSuspended) {
            \App\Support\Activity::quietly(fn () => $user->forceFill(['status' => 'suspended'])->save());
            \App\Support\Activity::log('account.suspended', ['subject_type' => 'user', 'subject_id' => $user->id, 'target_user_id' => $user->id,
                'store_id' => Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->value('id'), 'details' => ['reason' => $reason]]);
            $user->tokens()->delete(); // signed out on every device

            $store = Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->first();
            if ($store && $store->admin_status === Onlinestore::APPROVED) {
                $store->admin_status = Onlinestore::SUSPENDED;
                $store->rejection_reason = $reason;
                $store->save();
                $storeSuspended = true;
            }
        });

        if (($data['notify'] ?? false) && $user->email) {
            Mail::to($user->email)->send(new AccountStatusMail($user, 'suspended', $reason));
        }

        return response()->json(['data' => $this->present($user->fresh(), ['store_suspended' => $storeSuspended])]);
    }

    public function reactivate(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $user = User::findOrFail($id);
        $data = $request->validate(['notify' => 'nullable|boolean']);

        $storeReinstated = false;
        DB::transaction(function () use ($user, &$storeReinstated) {
            \App\Support\Activity::quietly(fn () => $user->forceFill(['status' => 'active'])->save());
            \App\Support\Activity::log('account.reactivated', ['subject_type' => 'user', 'subject_id' => $user->id, 'target_user_id' => $user->id,
                'store_id' => Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->value('id')]);

            // The store suspended with the account comes back (dates of its paid month are kept)
            $store = Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->first();
            if ($store && $store->admin_status === Onlinestore::SUSPENDED && $store->approved_at) {
                $store->admin_status = Onlinestore::APPROVED;
                $store->rejection_reason = null;
                $store->save();
                $storeReinstated = true;
            }
        });

        if (($data['notify'] ?? false) && $user->email) {
            Mail::to($user->email)->send(new AccountStatusMail($user, 'reactivated'));
        }

        return response()->json(['data' => $this->present($user->fresh(), ['store_reinstated' => $storeReinstated])]);
    }

    private function present(User $user, array $extra): array
    {
        return ['type' => 'users', 'id' => (string) $user->id, 'attributes' => array_merge([
            'status' => $user->status,
            'blocked' => $user->isBlocked(),
        ], $extra)];
    }
}

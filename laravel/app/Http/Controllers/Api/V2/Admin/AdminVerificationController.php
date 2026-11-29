<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Mail\CompanyMessageMail;
use App\Models\Onlinestore;
use App\Models\StoreDocument;
use App\Support\Activity;
use App\Support\StoreVerification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Document review for the admin dashboard (admin.rents.ma > company page), super-admin only:
 *   GET   admin/stores/{id}/verification     legal identity and documents of a company
 *   PATCH admin/store-documents/{id}         {status: approved|rejected, reason?}  (refusal emails the company)
 * When every required document is approved the company is marked verified. A store can only be
 * approved once it is verified (StoreApprovalController::approve).
 */
class AdminVerificationController extends Controller
{
    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    public function show(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $store = Onlinestore::withoutGlobalScopes()->findOrFail($id);
        return response()->json(['data' => StoreVerification::present($store, 'en')]);
    }

    public function review(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $doc = StoreDocument::findOrFail($id);
        $data = $request->validate([
            'status' => 'required|in:approved,rejected',
            'reason' => 'required_if:status,rejected|nullable|string|min:5|max:1000',
        ]);
        $store = Onlinestore::withoutGlobalScopes()->with('user')->findOrFail($doc->onlinestore_id);
        $reason = isset($data['reason']) ? trim(strip_tags($data['reason'])) : null;

        $doc->status = $data['status'];
        $doc->rejection_reason = $data['status'] === 'rejected' ? $reason : null;
        $doc->reviewed_by = $request->user()->id;
        $doc->reviewed_at = now();
        $doc->save();

        $b = StoreVerification::business($store);
        $state = StoreVerification::state($store);
        if ($state['state'] === 'verified' && !$b->verified_at) {
            $b->forceFill(['verified_at' => now(), 'verified_by' => $request->user()->id])->save();
        } elseif ($state['state'] !== 'verified' && $b->verified_at) {
            $b->forceFill(['verified_at' => null, 'verified_by' => null])->save();
        }

        Activity::log($data['status'] === 'approved' ? 'verification.document_approved' : 'verification.document_rejected', [
            'subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
            'details' => ['document' => $doc->type] + ($reason ? ['reason' => $reason] : []),
        ]);

        if ($data['status'] === 'rejected') {
            $this->emailRefusal($store, $doc->type, $reason);
        }

        return response()->json(['data' => StoreVerification::present($store->fresh(), 'en')]);
    }

    private function emailRefusal(Onlinestore $store, string $type, string $reason): void
    {
        try {
            $to = $store->email ?: optional($store->user)->email;
            if (!$to) {
                return;
            }
            $lang = $store->user && $store->user->sellerLocale() === 'en' ? 'en' : 'fr';
            $label = StoreVerification::DOCUMENTS[$type][$lang] ?? $type;
            $subject = $lang === 'fr' ? 'Document à renvoyer pour votre boutique' : 'Please send a new document for your store';
            $text = $lang === 'fr'
                ? "Bonjour,\n\nNous n'avons pas pu valider ce document : {$label}.\n\nMotif : {$reason}\n\nMerci d'en envoyer un nouveau dans votre espace loueur (Boutique > Vérification) : https://accounts.rents.ma/store/verification"
                : "Hello,\n\nWe could not accept this document: {$label}.\n\nReason: {$reason}\n\nPlease upload a new one in your partner portal (Store > Verification): https://accounts.rents.ma/store/verification";
            Mail::to($to)->send(new CompanyMessageMail($store, $subject, $text, $lang));
        } catch (\Throwable $e) {
            Log::warning('Document refusal mail failed', ['store' => $store->id, 'error' => $e->getMessage()]);
        }
    }
}

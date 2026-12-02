<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Models\Onlinestore;
use App\Models\StoreDocument;
use App\Models\User;
use App\Support\Activity;
use App\Support\StoreVerification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * The company's own verification (partner portal, accounts.rents.ma > Store > Verification):
 *   GET    my-verification                      where the application stands
 *   PUT    my-verification                      legal identity (legal name, form, RC, ICE, TP, manager)
 *   POST   my-verification/documents            upload a document {type, file}; replaces that type
 *   DELETE my-verification/documents/{id}       remove a document not approved yet
 *   POST   my-verification/submit               send the complete application to rents.ma
 *   GET    store-documents/{id}/file            the file itself: owner or super-admin only
 * A company only ever sees its own store (no store ID in the address).
 */
class StoreVerificationController extends Controller
{
    private function ownStore(Request $request): ?Onlinestore
    {
        return $request->user() ? Onlinestore::withoutGlobalScopes()->where('user_id', $request->user()->id)->first() : null;
    }

    private function lang(Request $request): string
    {
        return $request->user()?->sellerLocale() === 'en' ? 'en' : 'fr';
    }

    public function show(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'Create your store first.'], 404);
        }
        return response()->json(['data' => StoreVerification::present($store, $this->lang($request))]);
    }

    public function update(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'Create your store first.'], 404);
        }
        $data = $request->validate([
            'legal_name' => 'required|string|max:191',
            'legal_form' => ['required', Rule::in(StoreVerification::LEGAL_FORMS)],
            'rc_number' => 'required|string|max:50',
            'rc_city' => 'nullable|string|max:80',
            'ice' => ['required', 'regex:/^\d{15}$/'],
            'tp_number' => 'required|string|max:50',
            'manager_name' => 'required|string|max:191',
            'manager_id_number' => 'required|string|max:30',
        ], ['ice.regex' => 'The ICE has 15 digits.']);
        $clean = fn ($v) => $v === null ? null : trim(strip_tags($v));

        $b = StoreVerification::business($store);
        $b->fill([
            'legal_name' => $clean($data['legal_name']), 'legal_form' => $data['legal_form'], 'rc_number' => $clean($data['rc_number']),
            'rc_city' => $clean($data['rc_city'] ?? null), 'manager_name' => $clean($data['manager_name']),
        ])->save();
        $store->legal_document = $data['ice'];
        $store->patente_number = $clean($data['tp_number']);
        $store->cin_passport = $clean($data['manager_id_number']);
        Activity::quietly(fn () => $store->save()); // the line below says it once, without ID numbers
        Activity::log('verification.details_saved', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
            'details' => ['legal_name' => $b->legal_name, 'legal_form' => $b->legal_form]]);

        return response()->json(['data' => StoreVerification::present($store->fresh(), $this->lang($request))]);
    }

    public function upload(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'Create your store first.'], 404);
        }
        $data = $request->validate([
            'type' => ['required', Rule::in(array_keys(StoreVerification::DOCUMENTS))],
            'file' => StoreVerification::FILE_RULE,
        ]);
        $file = $request->file('file');
        $existing = StoreDocument::where('onlinestore_id', $store->id)->where('type', $data['type'])->orderByDesc('id')->first();
        if ($existing && $existing->status === 'approved') {
            return response()->json(['message' => 'This document is already approved. Contact rents.ma to change it.'], 422);
        }

        $ext = strtolower($file->guessExtension() ?: $file->getClientOriginalExtension());
        $path = 'private/store-documents/' . $store->id . '/' . $data['type'] . '-' . Str::random(32) . '.' . $ext;
        // A file that could not be stored is never recorded as uploaded (it showed "Server Error",
        // or was counted as sent while missing). The company sees a clear message instead.
        if (!$this->storeFile($path, $file)) {
            return response()->json(['message' => 'Your file could not be saved right now. Please try again in a few minutes.'], 503);
        }

        $doc = StoreDocument::create([
            'onlinestore_id' => $store->id, 'type' => $data['type'], 'path' => $path,
            'original_name' => mb_substr($file->getClientOriginalName(), 0, 191), 'mime' => $file->getMimeType(), 'size' => $file->getSize(),
            'status' => 'pending', 'uploaded_by' => $request->user()->id,
        ]);
        // The replaced version (pending or refused) is removed: one current file per type
        if ($existing) {
            $this->removeFile($existing);
        }
        Activity::log('verification.document_uploaded', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id,
            'details' => ['document' => $data['type'], 'replaced' => (bool) $existing]]);

        return response()->json(['data' => StoreVerification::present($store, $this->lang($request))], 201);
    }

    public function destroy(Request $request, $id)
    {
        $store = $this->ownStore($request);
        $doc = $store ? StoreDocument::where('onlinestore_id', $store->id)->find($id) : null;
        if (!$doc) {
            return response()->json(['message' => 'Document not found.'], 404);
        }
        if ($doc->status === 'approved') {
            return response()->json(['message' => 'An approved document cannot be removed.'], 422);
        }
        $this->removeFile($doc);
        return response()->json(['data' => StoreVerification::present($store, $this->lang($request))]);
    }

    public function submit(Request $request)
    {
        $store = $this->ownStore($request);
        if (!$store) {
            return response()->json(['message' => 'Create your store first.'], 404);
        }
        if (\App\Support\PartnerTerms::needsAcceptance($request->user())) {
            return response()->json(['message' => 'Accept the partner terms before sending your application.', 'errors' => ['terms' => ['Accept the partner terms first.']]], 422);
        }
        $state = StoreVerification::state($store);
        if ($state['missing_fields'] || $state['missing_documents'] || $state['rejected_documents']) {
            return response()->json(['message' => 'Your application is not complete yet.', 'errors' => ['application' => ['Fill in every field and upload every required document.']]] + $state, 422);
        }
        $b = StoreVerification::business($store);
        $b->submitted_at = now();
        $b->save();
        // A refused store goes back to review once it sends its documents again
        $resubmitted = $store->admin_status === Onlinestore::REJECTED;
        if ($resubmitted) {
            $store->admin_status = Onlinestore::PENDING;
            $store->save();
        }
        Activity::log('verification.submitted', ['subject_type' => 'store', 'subject_id' => $store->id, 'store_id' => $store->id, 'target_user_id' => $store->user_id]);

        try {
            foreach (User::role('super-admin')->whereNotNull('email')->get() as $admin) {
                Mail::to($admin->email)->send(new \App\Mail\StoreReviewMail($store, 'admin_new', $admin, true));
            }
        } catch (\Throwable $e) {
            Log::warning('Verification submit mail failed', ['store' => $store->id, 'error' => $e->getMessage()]);
        }

        return response()->json(['data' => StoreVerification::present($store->fresh(), $this->lang($request))]);
    }

    /** The file: its owner or a super-admin only. Never a public link. */
    public function file(Request $request, $id)
    {
        $user = $request->user();
        $doc = StoreDocument::find($id);
        if (!$doc || !$user) {
            return response()->json(['message' => 'Document not found.'], 404);
        }
        $owner = Onlinestore::withoutGlobalScopes()->where('id', $doc->onlinestore_id)->value('user_id');
        if ((int) $owner !== (int) $user->id && !$user->hasRole('super-admin')) {
            return response()->json(['message' => 'Document not found.'], 404);
        }
        $disk = Storage::disk(StoreVerification::disk());
        if (!$disk->exists($doc->path)) {
            return response()->json(['message' => 'The file is missing.'], 404);
        }
        return response($disk->get($doc->path), 200, [
            'Content-Type' => $doc->mime ?: 'application/octet-stream',
            'Content-Disposition' => 'inline; filename="' . preg_replace('/[^A-Za-z0-9._-]/', '_', $doc->original_name ?: 'document') . '"',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function storeFile(string $path, $file): bool
    {
        try {
            return (bool) Storage::disk(StoreVerification::disk())->put($path, file_get_contents($file->getRealPath()), 'private');
        } catch (\Throwable $e) {
            Log::error('Store document not saved', ['path' => $path, 'disk' => StoreVerification::disk(), 'error' => $e->getMessage()]);
            return false;
        }
    }

    private function removeFile(StoreDocument $doc): void
    {
        try {
            Storage::disk(StoreVerification::disk())->delete($doc->path);
        } catch (\Throwable $e) {
            Log::warning('Store document file not deleted', ['doc' => $doc->id, 'error' => $e->getMessage()]);
        }
        $doc->delete();
    }
}

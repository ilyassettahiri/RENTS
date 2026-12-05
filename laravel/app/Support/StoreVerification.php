<?php

namespace App\Support;

use App\Models\Onlinestore;
use App\Models\StoreBusiness;
use App\Models\StoreDocument;

/**
 * Verified businesses only: what a company must give rents.ma before its store can be approved.
 * Required: legal identity (legal name, legal form, RC, ICE, taxe professionnelle, manager and
 * their ID number) and four documents (RC extract, ICE certificate, taxe professionnelle,
 * manager's ID). Optional documents are shown to the team when present. The owner's own free
 * stores are exempt. Files live on a private disk and are only streamed through the API.
 */
class StoreVerification
{
    public const DOCUMENTS = [
        'rc' => ['required' => true, 'en' => 'Commercial register extract (Modèle J, under 3 months)', 'fr' => 'Extrait du registre de commerce (Modèle J, moins de 3 mois)'],
        'ice' => ['required' => true, 'en' => 'ICE certificate', 'fr' => 'Attestation ICE'],
        'tp' => ['required' => true, 'en' => 'Taxe professionnelle certificate', 'fr' => 'Attestation de taxe professionnelle'],
        'manager_id' => ['required' => true, 'en' => "Manager's ID card or passport", 'fr' => "CIN ou passeport du gérant"],
        'transport_authorization' => ['required' => false, 'en' => 'Car rental authorization (Ministry of Transport)', 'fr' => "Autorisation de location de voitures (ministère du Transport)"],
        'insurance' => ['required' => false, 'en' => 'Vehicle insurance certificate', 'fr' => "Attestation d'assurance des véhicules"],
        // Activities, tours, services (partner terms, 2026-12-05): never required, like the two above
        'liability_insurance' => ['required' => false, 'en' => 'Civil liability insurance certificate (activities, tours)', 'fr' => "Attestation d'assurance responsabilité civile (activités, excursions)"],
    ];

    /** Registered companies only (no auto-entrepreneurs or individuals). */
    public const LEGAL_FORMS = ['SARL', 'SARL_AU', 'SA', 'SNC', 'SCS', 'BRANCH'];

    public const FILE_RULE = 'required|file|mimes:pdf,jpg,jpeg,png,webp|max:10240';

    public static function disk(): string
    {
        return config('filesystems.documents_disk', 'spaces');
    }

    /**
     * rents.ma's own stores: free AND already approved (they are approved when created). A new
     * company store also reads "free" while it waits for review (the column's default), so a
     * store that was never approved is never exempt: it must send its documents.
     */
    public static function exempt(Onlinestore $store): bool
    {
        return $store->subscription_status === Onlinestore::FREE && $store->approved_at !== null;
    }

    /**
     * Shown to travellers as "Verified company": rents.ma checked its documents. rents.ma's own
     * free stores count as verified (they are rents.ma itself).
     */
    public static function isVerified(?Onlinestore $store): bool
    {
        if (!$store) {
            return false;
        }
        if (self::exempt($store)) {
            return true;
        }

        // Listing cards ask this once per listing: remember the answer per store for the rest of
        // this web request (one query per company, not per card). Not in console jobs (a queue
        // worker runs for hours and must see documents approved in the meantime).
        $memo = (!app()->runningInConsole() || app()->runningUnitTests()) ? request()->attributes : null;
        $key = 'rents.store_verified.' . $store->id;
        if ($memo && $memo->has($key)) {
            return $memo->get($key);
        }

        $verified = StoreBusiness::where('onlinestore_id', $store->id)->whereNotNull('verified_at')->exists();
        $memo?->set($key, $verified);

        return $verified;
    }

    public static function business(Onlinestore $store): StoreBusiness
    {
        return StoreBusiness::firstOrNew(['onlinestore_id' => $store->id]);
    }

    /** The latest document of each type. */
    public static function documents(Onlinestore $store)
    {
        return StoreDocument::where('onlinestore_id', $store->id)->orderByDesc('id')->get()->unique('type')->keyBy('type');
    }

    /**
     * Where the application stands:
     *   verified          all required documents approved
     *   changes_requested a document was refused: upload a new one
     *   submitted         complete and sent, waiting for rents.ma
     *   ready             complete, not sent yet
     *   incomplete        details or documents missing
     */
    public static function state(Onlinestore $store): array
    {
        $b = self::business($store);
        $docs = self::documents($store);
        $fields = [
            'legal_name' => $b->legal_name, 'legal_form' => $b->legal_form, 'rc_number' => $b->rc_number,
            'ice' => $store->legal_document, 'tp_number' => $store->patente_number,
            'manager_name' => $b->manager_name, 'manager_id_number' => $store->cin_passport,
        ];
        $missingFields = array_keys(array_filter($fields, fn ($v) => trim((string) $v) === ''));
        $required = array_keys(array_filter(self::DOCUMENTS, fn ($d) => $d['required']));
        $missingDocs = array_values(array_filter($required, fn ($t) => !isset($docs[$t])));
        $rejected = $docs->where('status', 'rejected')->keys()->values()->all();
        $allApproved = collect($required)->every(fn ($t) => isset($docs[$t]) && $docs[$t]->status === 'approved');

        $state = match (true) {
            $allApproved && !$missingFields => 'verified',
            (bool) $rejected => 'changes_requested',
            $missingFields || $missingDocs => 'incomplete',
            (bool) $b->submitted_at => 'submitted',
            default => 'ready',
        };

        return ['state' => $state, 'missing_fields' => $missingFields, 'missing_documents' => $missingDocs, 'rejected_documents' => $rejected];
    }

    /** Everything a screen needs (partner portal or admin). */
    public static function present(Onlinestore $store, string $lang = 'en'): array
    {
        $b = self::business($store);
        $docs = self::documents($store);
        $lang = $lang === 'fr' ? 'fr' : 'en';

        return [
            'store_id' => (string) $store->id,
            'exempt' => self::exempt($store),
            'store_status' => $store->admin_status,
            'details' => [
                'legal_name' => $b->legal_name,
                'legal_form' => $b->legal_form,
                'rc_number' => $b->rc_number,
                'rc_city' => $b->rc_city,
                'ice' => $store->legal_document,
                'tp_number' => $store->patente_number,
                'manager_name' => $b->manager_name,
                'manager_id_number' => $store->cin_passport,
            ],
            'legal_forms' => self::LEGAL_FORMS,
            'documents' => collect(self::DOCUMENTS)->map(fn ($meta, $type) => [
                'type' => $type,
                'label' => $meta[$lang],
                'required' => $meta['required'],
                'file' => isset($docs[$type]) ? [
                    'id' => (string) $docs[$type]->id,
                    'name' => $docs[$type]->original_name,
                    'mime' => $docs[$type]->mime,
                    'size' => $docs[$type]->size,
                    'status' => $docs[$type]->status,
                    'rejection_reason' => $docs[$type]->rejection_reason,
                    'uploaded_at' => $docs[$type]->created_at?->toIso8601String(),
                    'reviewed_at' => $docs[$type]->reviewed_at?->toIso8601String(),
                ] : null,
            ])->values(),
            'submitted_at' => $b->submitted_at?->toIso8601String(),
            'verified_at' => $b->verified_at?->toIso8601String(),
            // Partner terms accepted by the store owner (null while acceptance is off)
            'terms' => [
                'version' => PartnerTerms::version(),
                'accepted_at' => PartnerTerms::acceptedAt($store->user_id ? \App\Models\User::find($store->user_id) : null),
            ],
        ] + self::state($store);
    }
}

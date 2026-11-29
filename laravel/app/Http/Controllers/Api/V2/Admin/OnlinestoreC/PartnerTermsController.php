<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use App\Models\Onlinestore;
use App\Support\Activity;
use App\Support\PartnerTerms;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Partner terms acceptance (partner portal):
 *   GET  my-terms           current version, and whether this account accepted it
 *   POST my-terms/accept    {version}  records the acceptance (date, IP)
 */
class PartnerTermsController extends Controller
{
    public function show(Request $request)
    {
        return response()->json(['data' => [
            'version' => PartnerTerms::version(),
            'required' => (bool) PartnerTerms::version(),
            'accepted_at' => PartnerTerms::acceptedAt($request->user()),
            'url_en' => 'https://rents.ma/partners/terms',
            'url_fr' => 'https://rents.ma/fr/partners/terms',
        ]]);
    }

    public function accept(Request $request)
    {
        $current = PartnerTerms::version();
        if (!$current) {
            return response()->json(['message' => 'There are no partner terms to accept yet.'], 422);
        }
        $data = $request->validate(['version' => 'required|string|max:20']);
        if ($data['version'] !== $current) {
            return response()->json(['message' => 'The partner terms have changed. Please reload the page and read the new version.'], 422);
        }
        $user = $request->user();
        $store = Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->value('id');
        $exists = DB::table('terms_acceptances')->where('user_id', $user->id)->where('document', 'partner_terms')->where('version', $current)->exists();
        if (!$exists) {
            DB::table('terms_acceptances')->insert([
                'user_id' => $user->id, 'onlinestore_id' => $store, 'document' => 'partner_terms', 'version' => $current,
                'ip' => $request->ip(), 'accepted_at' => now(),
            ]);
            Activity::log('verification.terms_accepted', ['subject_type' => 'user', 'subject_id' => $user->id, 'target_user_id' => $user->id, 'store_id' => $store, 'details' => ['version' => $current]]);
        }
        return $this->show($request);
    }
}

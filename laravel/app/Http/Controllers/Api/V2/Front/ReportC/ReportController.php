<?php

namespace App\Http\Controllers\Api\V2\Front\ReportC;

use App\Http\Controllers\Controller;
use App\Mail\AdminNoticeMail;
use App\Models\Listing;
use App\Models\Onlinestore;
use App\Models\Report;
use App\Support\Activity;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

/**
 * "Report a problem" on rents.ma (listing page, company page, chat). Open to guests (email
 * required) and signed-in accounts; limited per visitor (RateLimiter 'report').
 *   POST reports {reason, message, listing_id? | store_id? | company_user_id?, reservation_id?, email?, name?, source?, lang?}
 * (company_user_id: the company owner's account, which is what the chat knows.)
 * The team is emailed at contact@rents.ma and sees it in admin.rents.ma > Reports. The company
 * is not told automatically: the team decides what to do.
 */
class ReportController extends Controller
{
    public function store(Request $request)
    {
        $user = auth('sanctum')->user();

        // Honeypot: a hidden field real visitors never fill. Answer as if it worked.
        if (filled($request->input('website'))) {
            return response()->json(['message' => 'Thank you, your report was sent.'], 201);
        }

        $data = $request->validate([
            'reason' => ['required', Rule::in(Report::REASONS)],
            'message' => 'required|string|min:10|max:2000',
            'listing_id' => 'nullable|integer|required_without_all:store_id,company_user_id',
            'store_id' => 'nullable|integer|required_without_all:listing_id,company_user_id',
            'company_user_id' => 'nullable|integer',
            'reservation_id' => 'nullable|integer',
            'email' => [$user ? 'nullable' : 'required', 'email', 'max:191'],
            'name' => 'nullable|string|max:120',
            'source' => 'nullable|in:listing,store,chat',
            'lang' => 'nullable|in:en,fr',
        ]);

        $listing = !empty($data['listing_id']) ? Listing::withoutGlobalScopes()->find($data['listing_id']) : null;
        $storeId = $listing?->onlinestore_id ?? ($data['store_id'] ?? null)
            ?? (!empty($data['company_user_id']) ? Onlinestore::withoutGlobalScopes()->where('user_id', $data['company_user_id'])->value('id') : null);
        $store = $storeId ? Onlinestore::withoutGlobalScopes()->find($storeId) : null;
        if (!$store) {
            return response()->json(['message' => 'This company or listing was not found.', 'errors' => ['store_id' => ['Not found.']]], 422);
        }

        // Link the reporter's booking with this company, so the team has the context. Only the
        // traveller's own bookings (same rule as their booking page: their account or their email,
        // not a booking of their own store). The booking page sends its number; otherwise the most
        // recent one with this company. Older bookings have no onlinestore_id, so the company is
        // also found through the booked listing.
        $reservationId = null;
        if ($user) {
            $own = fn () => DB::table('reservations')
                ->where(fn ($q) => $q->where('seller_id', '!=', $user->id)->orWhereNull('seller_id'))
                ->where(fn ($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email));
            $withStore = fn ($q) => $q->where('onlinestore_id', $store->id)
                ->orWhereIn('listing_id', DB::table('listings')->where('onlinestore_id', $store->id)->select('id'));
            if (!empty($data['reservation_id'])) {
                $reservationId = $own()->where('id', $data['reservation_id'])->where($withStore)->value('id');
            }
            $reservationId ??= $own()->where($withStore)->orderByDesc('reservationstart')->value('id');
        }

        $report = Report::create([
            'onlinestore_id' => $store->id,
            'listing_id' => $listing?->id,
            'reservation_id' => $reservationId,
            'reporter_id' => $user?->id,
            'name' => trim(strip_tags((string) ($data['name'] ?? $user?->name ?? ''))) ?: null,
            'email' => $user?->email ?: $data['email'],
            'reason' => $data['reason'],
            'message' => trim(strip_tags($data['message'])),
            'source' => $data['source'] ?? ($listing ? 'listing' : 'store'),
            'lang' => $data['lang'] ?? null,
            'ip' => $request->ip(),
        ]);

        Activity::log('report.created', [
            'subject_type' => 'report', 'subject_id' => $report->id, 'store_id' => $store->id,
            'target_user_id' => $store->user_id, 'actor_role' => $user ? null : 'guest',
            'details' => ['reason' => $report->reason, 'listing_id' => $listing?->id],
        ]);

        try {
            $text = "Nouveau signalement sur {$store->name}" . ($listing ? " (annonce : {$listing->title})" : '') . ".\n\n"
                . 'Motif : ' . (Report::LABELS_FR[$report->reason] ?? $report->reason) . "\n"
                . 'De : ' . ($report->name ? "{$report->name} " : '') . "<{$report->email}>" . ($user ? '' : ' (sans compte)') . "\n"
                . ($reservationId ? "Réservation liée : #{$reservationId}\n" : '')
                . "\nMessage :\n{$report->message}";
            Mail::to('contact@rents.ma')->send(new AdminNoticeMail('Signalement : ' . $store->name, $text, 'https://admin.rents.ma/dashboard/reports/'));
        } catch (\Throwable $e) {
            Log::warning('Report notice failed', ['report' => $report->id, 'error' => $e->getMessage()]);
        }

        return response()->json(['message' => 'Thank you, your report was sent.', 'data' => ['id' => (string) $report->id]], 201);
    }
}

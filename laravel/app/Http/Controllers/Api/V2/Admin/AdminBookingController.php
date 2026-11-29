<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Mail\CompanyMessageMail;
use App\Mail\ReservationCancelledMail;
use App\Models\Onlinestore;
use App\Models\Reservation;
use App\Support\Activity;
use App\Support\GuestEmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * One booking for the admin dashboard (admin.rents.ma), super-admin only:
 *   GET   admin/bookings/{id}          everything about it
 *   PATCH admin/bookings/{id}/status   {status, reason?, notify?}  settle a dispute: cancel it
 *                                      (reason required; customer and company emailed if notify),
 *                                      or set it upcoming / active / completed
 * Each change is recorded in the activity history with the reason.
 */
class AdminBookingController extends Controller
{
    private const SETTABLE = ['upcoming', 'active', 'completed', 'canceled'];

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
        return response()->json(['data' => $this->present(Reservation::findOrFail($id))]);
    }

    public function status(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $booking = Reservation::findOrFail($id);
        $data = $request->validate([
            'status' => 'required|in:' . implode(',', self::SETTABLE),
            'reason' => 'required_if:status,canceled|nullable|string|min:5|max:1000',
            'notify' => 'nullable|boolean',
        ]);
        if ($booking->status === $data['status']) {
            return response()->json(['message' => 'The booking already has this status.'], 422);
        }
        $old = $booking->status;
        $reason = isset($data['reason']) ? trim(strip_tags($data['reason'])) : null;

        $booking->status = $data['status'];
        Activity::quietly(fn () => $booking->save());
        $storeId = $booking->onlinestore_id ?: DB::table('listings')->where('id', $booking->listing_id)->value('onlinestore_id');
        Activity::log('booking.status_changed_by_admin', [
            'subject_type' => 'booking', 'subject_id' => $booking->id, 'store_id' => $storeId, 'target_user_id' => $booking->user_id,
            'details' => ['values' => ['status' => [$old, $data['status']]], 'reason' => $reason],
        ]);

        $emailed = [];
        if ($data['status'] === 'canceled' && ($data['notify'] ?? false)) {
            $emailed = $this->emailCancellation($booking, $reason, $storeId);
        }

        return response()->json(['data' => $this->present($booking->fresh()) + ['emailed' => $emailed]]);
    }

    /** Customer: the usual cancellation email with the reason. Company: a short message from rents.ma. */
    private function emailCancellation(Reservation $booking, string $reason, $storeId): array
    {
        $sent = [];
        try {
            $customer = $booking->email ?: optional($booking->user)->email;
            if ($customer && !GuestEmail::isPlaceholder($customer)) {
                Mail::to($customer)->send(new ReservationCancelledMail($booking, $reason));
                $sent[] = 'customer';
            }
            $store = $storeId ? Onlinestore::withoutGlobalScopes()->with('user')->find($storeId) : null;
            $to = $store ? ($store->email ?: optional($store->user)->email) : null;
            if ($to) {
                $lang = $store->user && $store->user->sellerLocale() === 'en' ? 'en' : 'fr';
                $listing = DB::table('listings')->where('id', $booking->listing_id)->value('title');
                $subject = $lang === 'fr' ? "Réservation n°{$booking->id} annulée par rents.ma" : "Booking #{$booking->id} cancelled by rents.ma";
                $dates = substr((string) $booking->reservationstart, 0, 10) . ' → ' . substr((string) $booking->reservationsend, 0, 10);
                $text = $lang === 'fr'
                    ? "Bonjour,\n\nL'équipe rents.ma a annulé la réservation n°{$booking->id}" . ($listing ? " ({$listing})" : '') . " du {$dates}.\n\nMotif : {$reason}\n\nLes dates sont de nouveau disponibles. Le client a été prévenu."
                    : "Hello,\n\nThe rents.ma team cancelled booking #{$booking->id}" . ($listing ? " ({$listing})" : '') . " for {$dates}.\n\nReason: {$reason}\n\nThe dates are available again. The customer has been told.";
                Mail::to($to)->send(new CompanyMessageMail($store, $subject, $text, $lang));
                $sent[] = 'company';
            }
        } catch (\Throwable $e) {
            Log::warning('Admin cancellation email failed for booking ' . $booking->id . ': ' . $e->getMessage());
        }
        return $sent;
    }

    private function present(Reservation $b): array
    {
        $listing = $b->listing_id ? DB::table('listings')->where('id', $b->listing_id)->first(['id', 'title', 'category', 'city', 'url', 'onlinestore_id']) : null;
        $storeId = $b->onlinestore_id ?: $listing?->onlinestore_id;
        $store = $storeId ? DB::table('onlinestores')->where('id', $storeId)->first(['id', 'name', 'email', 'phone']) : null;
        $review = DB::table('reviews')->where('reservation_id', $b->id)->first(['id', 'rating', 'description', 'status']);

        return [
            'id' => (string) $b->id,
            'status' => $b->status,
            'payment_status' => $b->payment_status,
            'payment_method' => $b->payment_method,
            'start' => $b->reservationstart,
            'end' => $b->reservationsend,
            'total' => (float) $b->total,
            'total_paid' => (float) $b->total_paid,
            'persons' => $b->persons,
            'guests' => $b->guests,
            'created_at' => $b->created_at?->toIso8601String(),
            'updated_at' => $b->updated_at?->toIso8601String(),
            'customer' => [
                'account_id' => $b->user_id ? (string) $b->user_id : null,
                'name' => $b->name ?: trim($b->first_name . ' ' . $b->last_name),
                'email' => GuestEmail::isPlaceholder($b->email) ? null : $b->email,
                'phone' => $b->phone,
                'nationality' => $b->nationality,
                'country' => $b->country,
                'city' => $b->city,
            ],
            'listing' => $listing ? ['id' => (string) $listing->id, 'title' => $listing->title, 'category' => $listing->category, 'city' => $listing->city] : null,
            'store' => $store ? ['id' => (string) $store->id, 'name' => $store->name, 'email' => $store->email, 'phone' => $store->phone] : null,
            'review' => $review ? ['id' => (string) $review->id, 'rating' => (int) $review->rating, 'text' => $review->description, 'status' => $review->status] : null,
            'settable_statuses' => self::SETTABLE,
        ];
    }
}

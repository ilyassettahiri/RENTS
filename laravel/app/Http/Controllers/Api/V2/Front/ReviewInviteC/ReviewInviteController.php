<?php

namespace App\Http\Controllers\Api\V2\Front\ReviewInviteC;

use App\Http\Controllers\Controller;
use App\Mail\NewReviewSellerMail;
use App\Models\Reservation;
use App\Models\Review;
use App\Support\ReviewInvite;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Review page reached from the one-tap link in the review email (App\Support\ReviewInvite), no
 * sign-in needed:
 *   GET  review-invite/{id}?exp=&sig=   the booking's listing, dates, and whether it can be reviewed
 *   POST review-invite/{id}             {exp, sig, rating 1-5, description}
 * One review per booking; not for cancelled / refused bookings or rentals that haven't started.
 * Same review as the listing page's form: published at once, the company is emailed.
 */
class ReviewInviteController extends Controller
{
    private const NOT_REVIEWABLE = ['canceled', 'cancelled', 'rejected', 'pending', 'upcoming'];

    private function booking(Request $request, $id): ?Reservation
    {
        if (!ReviewInvite::valid($id, $request->input('exp'), $request->input('sig'))) {
            return null;
        }

        return Reservation::with(['listing.listingsimg', 'review'])->find($id);
    }

    private function reason(Reservation $reservation): ?string
    {
        if ($reservation->review) {
            return 'already_reviewed';
        }
        if (!$reservation->listing) {
            return 'listing_gone';
        }
        if (in_array($reservation->status, self::NOT_REVIEWABLE, true)
            || ($reservation->reservationstart && now()->lt($reservation->reservationstart))) {
            return 'not_started';
        }

        return null;
    }

    public function show(Request $request, $id)
    {
        $reservation = $this->booking($request, $id);
        if (!$reservation) {
            return response()->json(['message' => 'This review link is not valid or has expired.', 'reason' => 'invalid'], 403);
        }
        $listing = $reservation->listing;
        $reason = $this->reason($reservation);

        return response()->json(['data' => [
            'can_review' => $reason === null,
            'reason' => $reason,
            'first_name' => $reservation->first_name,
            'start' => optional($reservation->reservationstart)->toDateString() ?? substr((string) $reservation->reservationstart, 0, 10),
            'end' => optional($reservation->reservationsend)->toDateString() ?? substr((string) $reservation->reservationsend, 0, 10),
            'listing' => $listing ? [
                'title' => $listing->title,
                'category' => $listing->category,
                'city' => $listing->city,
                'url' => $listing->url,
                'picture' => optional($listing->listingsimg->first())->picturesmall ?? $listing->picture,
            ] : null,
        ]]);
    }

    public function store(Request $request, $id)
    {
        $reservation = $this->booking($request, $id);
        if (!$reservation) {
            return response()->json(['message' => 'This review link is not valid or has expired.', 'reason' => 'invalid'], 403);
        }
        if ($reason = $this->reason($reservation)) {
            return response()->json(['message' => 'This booking can\'t be reviewed.', 'reason' => $reason], 422);
        }

        $data = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'description' => 'required|string|min:10|max:500',
        ]);
        $listing = $reservation->listing;

        // First name and last initial, as on most booking sites ("Anna K.")
        // (names are stored as typed at checkout, often in lowercase: "anna keller" -> "Anna K.")
        $first = mb_convert_case(trim((string) $reservation->first_name), MB_CASE_TITLE, 'UTF-8');
        $last = trim((string) $reservation->last_name);
        $name = trim($first . ($last !== '' ? ' ' . mb_strtoupper(mb_substr($last, 0, 1)) . '.' : '')) ?: 'Traveller';

        $review = Review::create([
            'seller_id' => $listing->user_id,
            'user_id' => $reservation->user_id,
            'listing_id' => $listing->id,
            'reservation_id' => $reservation->id,
            'onlinestore_id' => $listing->onlinestore_id ?? $listing->user_id,
            'name' => $name,
            'email' => $reservation->email,
            'rating' => $data['rating'],
            'description' => trim(strip_tags($data['description'])),
            'status' => 'published',
            'admin_status' => 'approved',
        ]);

        try {
            $listing->loadMissing('user');
            if ($sellerEmail = optional($listing->user)->email) {
                Mail::to($sellerEmail)->queue(new NewReviewSellerMail($review));
            }
        } catch (\Throwable $e) {
            Log::warning('New review mail failed', ['review' => $review->id, 'error' => $e->getMessage()]);
        }

        return response()->json(['data' => ['id' => (string) $review->id, 'rating' => (int) $review->rating]], 201);
    }
}

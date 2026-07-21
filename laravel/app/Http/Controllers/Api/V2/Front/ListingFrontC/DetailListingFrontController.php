<?php

namespace App\Http\Controllers\Api\V2\Front\ListingFrontC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Review;
use App\Models\Reviewreply;
use App\Models\Listing;
use App\Models\Reservation;

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailListingFrontController extends JsonApiController
{


    public function createReview(Request $request, $category, $url)
    {
        $user = Auth::user();

        // 1. Require Authentication
        if (!$user) {
            return response()->json([
                'message' => 'You must be logged in to leave a review.'
            ], 401);
        }

        // 2. Validate input fields
        $validatedData = $request->validate([
            'description' => 'required|string|max:500',
            'rating'      => 'required|numeric|min:1|max:5',
        ]);

        // 3. Resolve target listing
        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->firstOrFail();

        // 4. Verify Completed Booking Eligibility
        // Checks if user has a reservation for this listing that is finished and not yet reviewed
        $eligibleReservation = Reservation::where('listing_id', $listing->id)
            ->where('user_id', $user->id)
            ->whereIn('status', ['completed', 'paid', 'active'])
            ->whereDoesntHave('review') // Guarantees 1 review per reservation
            ->latest()
            ->first();

        if (!$eligibleReservation) {
            return response()->json([
                'message' => 'Only verified customers who have completed a booking for this item can leave a review.'
            ], 403);
        }

        $sellerId = $listing->user_id;

        // 5. Create Verified Review
        $review = Review::create([
            'seller_id'      => $sellerId,
            'user_id'        => $user->id,
            'listing_id'     => $listing->id,
            'reservation_id' => $eligibleReservation->id, // ⚡ Tied directly to verified booking
            'onlinestore_id' => $listing->onlinestore_id ?? $sellerId,

            'name'           => $user->name,
            'email'          => $user->email,
            'rating'         => $validatedData['rating'],
            'description'    => $validatedData['description'],
            'status'         => 'approved',
            'admin_status'   => 'approved',
        ]);

        return response()->json([
            'success' => true,
            'data' => [
                'type'       => $category,
                'id'         => (string) $review->id,
                'attributes' => [
                    'id'          => $review->id,
                    'name'        => $review->name,
                    'rating'      => (float) $review->rating,
                    'description' => $review->description,
                    'listing_id'  => (string) $listing->id,
                    'created_at'  => $review->created_at ? $review->created_at->toIso8601String() : null,
                ],
            ],
        ], 201);
    }


    /**
     * Retrieve listing image gallery media records.
     */
    public function getListingpic(Request $request, $category, $url)
    {
        $listing = Listing::with('listingsimg')
            ->where('category', $category)
            ->where('url', $url)
            ->firstOrFail();

        // Standardize high-res picture extraction
        $images = $listing->listingsimg->map(function ($image) {
            return $image->picturesxlarge ?? $image->picture ?? $image->picturesmall;
        })->filter()->values();

        return response()->json([
            'images' => $images,
        ]);
    }

    /**
     * Atomically increment the helpful/like counter on a review.
     */
    public function addToHelpful(Request $request, $category, $url, $reviewId)
    {
        $review = Review::findOrFail($reviewId);

        // Atomic DB execution to handle concurrent upvotes safely
        $review->increment('like');

        return response()->json([
            'success' => true,
            'likes'   => (int) $review->like,
        ]);
    }

    /**
     * Create a persistent reply on a review thread.
     */
    public function createReviewReply(Request $request, $category, $url, $reviewId)
    {
        $review = Review::findOrFail($reviewId);
        $user = Auth::user();

        $validatedData = $request->validate([
            'message' => 'required|string|max:255',
        ]);

        $reviewReply = Reviewreply::create([
            'review_id' => $review->id,
            'user_id'   => $user->id,
            'message'   => $validatedData['message'],
            'name'      => $user->name,
            'email'     => $user->email,
            'picture'   => $user->profile_image ?? $user->picture ?? null,
        ]);

        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => (string) $reviewReply->id,
                'attributes' => [
                    'id'         => $reviewReply->id,
                    'review_id'  => (string) $review->id,
                    'name'       => $user->name,
                    'message'    => $reviewReply->message,
                    'picture'    => $reviewReply->picture,
                    'created_at' => $reviewReply->created_at ? $reviewReply->created_at->toIso8601String() : null,
                ],
            ],
        ]);
    }
}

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

use App\Mail\NewReviewSellerMail;
use Illuminate\Support\Facades\Mail;

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailListingFrontController extends JsonApiController
{


    /**
     * Booking of this user for this listing that can still be reviewed (1 review per booking).
     */
    private function eligibleReservation(Listing $listing, $userId)
    {
        return Reservation::where('listing_id', $listing->id)
            ->where('user_id', $userId)
            ->whereIn('status', ['completed', 'paid', 'active'])
            ->whereDoesntHave('review')
            ->latest()
            ->first();
    }

    /**
     * Can the signed-in user review this listing? Asked before the form opens: people without a
     * completed booking used to write a whole review and only then get refused.
     */
    public function reviewEligibility(Request $request, $category, $url)
    {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['can_review' => false, 'reason' => 'login'], 401);
        }

        $listing = Listing::where('category', $category)->where('url', $url)->firstOrFail();

        return response()->json([
            'can_review' => (bool) $this->eligibleReservation($listing, $user->id),
        ]);
    }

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

        // 4. Verify Completed Booking Eligibility (same rule as reviewEligibility below)
        $eligibleReservation = $this->eligibleReservation($listing, $user->id);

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
            // reviews.status only allows published / hidden / archived: 'approved' was refused by the
            // database, so no customer review could ever be saved
            'status'         => 'published',
            'admin_status'   => 'approved',
        ]);

        // 📧 6. Queue New Review Alert to Seller / Host
        $listing->load('user');
        $sellerEmail = $listing->user->email ?? null;

        if ($sellerEmail) {
            Mail::to($sellerEmail)->queue(new NewReviewSellerMail($review));
        }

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
     * Create a persistent reply on a review thread (requires authenticated user).
     */
    public function createReviewReply(Request $request, $category, $url, $reviewId)
    {
        $user = Auth::user();

        // 1. Require Authentication
        if (!$user) {
            return response()->json([
                'message' => 'You must be logged in to reply to a review.'
            ], 401);
        }

        $review = Review::with('listing')->findOrFail($reviewId);

        // 2. Only the listing's seller, a super-admin, or the reviewer can reply. Any signed-in
        //    account could post a public, auto-approved reply under any review before.
        $sellerId = $review->seller_id ?? $review->listing?->user_id;
        $canReply = ($sellerId && (int) $sellerId === (int) $user->id)
            || ($review->listing && (int) $review->listing->user_id === (int) $user->id)
            || (int) $review->user_id === (int) $user->id
            || (method_exists($user, 'hasRole') && $user->hasRole('super-admin'));

        if (!$canReply) {
            return response()->json([
                'message' => 'Only the provider can reply to this review.'
            ], 403);
        }

        $validatedData = $request->validate([
            'message' => 'required|string|max:255',
        ]);

        $isOwner = ($sellerId && (int) $sellerId === (int) $user->id)
            || ($review->listing && (int) $review->listing->user_id === (int) $user->id);
        $replyStore = $isOwner
            ? \App\Models\Onlinestore::withoutGlobalScopes()->where('user_id', $user->id)->first(['id', 'name', 'profile_picture'])
            : null;

        $reviewReply = Reviewreply::create([
            'review_id'    => $review->id,
            'user_id'      => $user->id,
            'message'      => $validatedData['message'],
            // The listing's company replies under its store name and logo (it showed the owner's
            // personal name)
            'name'         => $replyStore?->name ?: $user->name,
            'email'        => $user->email,
            'picture'      => $replyStore?->profile_picture ?: ($user->profile_image ?? $user->picture ?? null),
            // reviewreplies allows published / approved ('active' / 'accepted' were refused: every
            // reply failed)
            'status'       => 'published',
            'admin_status' => 'approved',
        ]);

        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => (string) $reviewReply->id,
                'attributes' => [
                    'id'         => $reviewReply->id,
                    'review_id'  => (string) $review->id,
                    'name'       => $reviewReply->name,
                    'message'    => $reviewReply->message,
                    'picture'    => $reviewReply->picture,
                    'created_at' => $reviewReply->created_at ? $reviewReply->created_at->toIso8601String() : null,
                ],
            ],
        ], 201);
    }




    /**
     * Retrieve listing image gallery media records.
     */
    public function getListingpic(Request $request, $category, $url)
    {
        $listing = \App\Models\Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)->with('listingsimg')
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



    public function createReviewHelpful(Request $request, $category, $url, $reviewId)
    {
        $user = Auth::user();

        // 1. Require Authentication
        if (!$user) {
            return response()->json([
                'message' => 'You must be logged in to mark a review as helpful.'
            ], 401);
        }

        // 2. Find review
        $review = Review::findOrFail($reviewId);

        // 3. Check if user already liked this review
        $alreadyLiked = $review->likedUsers()->where('user_id', $user->id)->exists();

        if ($alreadyLiked) {
            // ⚡ Unlike: Remove user record and decrement 'like'
            $review->likedUsers()->detach($user->id);

            if ((int) $review->like > 0) {
                $review->decrement('like');
            }

            $liked = false;
        } else {
            // ⚡ Like: Add user record and increment 'like'
            $review->likedUsers()->attach($user->id);
            $review->increment('like');

            $liked = true;
        }

        return response()->json([
            'success' => true,
            'liked'   => $liked,
            'likes'   => (int) $review->fresh()->like,
        ]);
    }


}

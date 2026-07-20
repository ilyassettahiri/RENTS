<?php

namespace App\Http\Controllers\Api\V2\Front\ListingFrontC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Review;
use App\Models\Reviewreply;
use App\Models\Listing;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailListingFrontController extends JsonApiController
{
    /**
     * Submit a customer review bound to the listing and vendor workspace.
     */
    public function createReview(Request $request, $category, $url)
    {
        // Validate public review payload
        $validatedData = $request->validate([
            'name'        => 'required|string|max:255',
            'email'       => 'required|email|max:255',
            'description' => 'required|string|max:255',
            'rating'      => 'required|numeric|min:1|max:5',
        ]);

        // Resolve target listing from central catalog
        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->firstOrFail();

        $sellerId = $listing->user_id; // Owning vendor ID

        // Persist review with seller isolation boundary
        $review = Review::create([
            'seller_id'      => $sellerId,        // ⚡ Scopes review to vendor workspace
            'user_id'        => Auth::id(),        // Optional auth customer or null
            'listing_id'     => $listing->id,
            'onlinestore_id' => $listing->onlinestore_id ?? $sellerId,

            'name'           => $validatedData['name'],
            'email'          => $validatedData['email'],
            'rating'         => $validatedData['rating'],
            'description'    => $validatedData['description'],
            'status'         => 'active',
            'admin_status'   => 'pending',
        ]);

        return response()->json([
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
        ]);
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

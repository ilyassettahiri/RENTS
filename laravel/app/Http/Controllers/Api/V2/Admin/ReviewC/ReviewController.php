<?php

namespace App\Http\Controllers\Api\V2\Admin\ReviewC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Review;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class ReviewController extends JsonApiController
{
    /**
     * Display a listing of reviews for the authenticated seller's assets.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $reviews = Review::with(['listing:id,title,picture,category', 'reviewreply:id,review_id,user_id'])
            ->where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $reviews->map(function ($review) use ($user) {
                return [
                    'type' => 'reviews',
                    'id' => (string) $review->id,
                    'attributes' => [
                        'id' => $review->id,
                        'name' => $review->name,
                        'email' => $review->email,
                        'rating' => (float) $review->rating,
                        'like' => $review->like,
                        'description' => $review->description,
                        'status' => $review->status,
                        'admin_status' => $review->admin_status,

                        // Dynamic listing info via foreign key
                        'listing_title' => $review->listing->title ?? null,
                        'listing_picture' => $review->listing->picture ?? null,
                        'listing_category' => $review->listing->category ?? null,
                        // the seller already answered it publicly (the list shows "Needs reply" otherwise)
                        'replied' => $review->reviewreply->contains(fn ($r) => (int) $r->user_id === (int) $user->id),

                        'created_at' => $review->created_at,
                        'updated_at' => $review->updated_at,
                    ],
                    'relationships' => [
                        'seller' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $user->id,
                            ],
                        ],
                        'author' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $review->user_id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    /**
     * Display the specified review details.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // Enforce seller isolation boundary
        $review = Review::with(['listing:id,title,picture,category,url,city', 'reviewreply'])
            ->where('seller_id', $user->id)
            ->findOrFail($route->resourceId());

        return response()->json([
            'data' => [
                'type' => 'reviews',
                'id' => (string) $review->id,
                'attributes' => [
                    'id' => $review->id,
                    'name' => $review->name,
                    'email' => $review->email,
                    'rating' => (float) $review->rating,
                    'like' => $review->like,
                    'description' => $review->description,
                    'status' => $review->status,
                    'admin_status' => $review->admin_status,

                    // Target identifiers
                    'listing_id' => $review->listing_id,
                    'listing_title' => $review->listing->title ?? null,
                    'listing_picture' => $review->listing->picture ?? null,
                    // For the dashboard's "public reply" card (replies are shown on the listing page)
                    'listing_category' => $review->listing->category ?? null,
                    'listing_url' => $review->listing->url ?? null,
                    'listing_city' => $review->listing->city ?? null,
                    'replies' => $review->reviewreply->sortBy('created_at')->values()->map(fn ($r) => [
                        'id' => $r->id,
                        'name' => $r->name,
                        'message' => $r->message,
                        'mine' => (int) $r->user_id === (int) $user->id,
                        'created_at' => $r->created_at ? $r->created_at->toIso8601String() : null,
                    ]),

                    'created_at' => $review->created_at,
                    'updated_at' => $review->updated_at,
                ],
                'relationships' => [
                    'seller' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                    'author' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $review->user_id,
                        ],
                    ],
                ],
            ]
        ]);
    }

    /**
     * Delete a review from the seller's workspace.
     */
    public function delete(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $id = $route->resourceId();

        $review = Review::where('seller_id', $user->id)->find($id);

        if (!$review) {
            return response()->json(['message' => 'Review not found or access denied'], 404);
        }

        $review->delete();

        return response()->json(['message' => 'Review deleted successfully'], 200);
    }

    /**
     * Update moderation status of a review.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        // Only rents.ma hides or archives reviews (admin.rents.ma > Reviews). A company could hide its
        // bad reviews this way; it can reply instead, or ask rents.ma to hide an abusive one.
        if (!$user || !$user->hasRole('super-admin')) {
            return response()->json([
                'message' => 'Only rents.ma can hide a review. If a review is abusive, contact the rents.ma team.',
            ], 403);
        }

        $review = Review::findOrFail($id);
        $status = $request->input('status');

        // reviews.status is an enum of published / hidden / archived. The old list ('approved',
        // 'pending', 'spam') made the database refuse the save (500) for most choices.
        if (!in_array($status, ['published', 'hidden', 'archived'], true)) {
            return response()->json([
                'message' => 'Invalid status.',
                'errors' => ['status' => ['Choose published, hidden or archived.']],
            ], 422);
        }
        $review->status = $status;
        $review->save();

        return response()->json([
            'data' => [
                'type' => 'reviews',
                'id' => (string) $review->id,
                'attributes' => [
                    'status' => $review->status,
                ],
            ],
        ]);
    }
}

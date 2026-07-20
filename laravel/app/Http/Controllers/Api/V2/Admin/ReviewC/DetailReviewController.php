<?php

namespace App\Http\Controllers\Api\V2\Admin\ReviewC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Review;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailReviewController extends JsonApiController
{
    /**
     * Display detailed review metrics and feedback for the authenticated seller's shop.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $reviews = Review::with(['listing:id,title,picture'])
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

                        // Dynamic listing relationship snapshot
                        'listing_id' => $review->listing_id ? (string) $review->listing_id : null,
                        'listing_title' => $review->listing->title ?? null,
                        'listing_picture' => $review->listing->picture ?? null,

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
}

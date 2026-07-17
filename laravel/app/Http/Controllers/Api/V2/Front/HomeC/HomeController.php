<?php

namespace App\Http\Controllers\Api\V2\Front\HomeC;

use App\Http\Controllers\Controller; // Changed from JsonApiController to standard Controller
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use App\Models\Listing;
use App\Models\Favorite;

class HomeController extends Controller
{
    /**
     * Handle the public home page feed.
     *
     * @param \Illuminate\Http\Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request) // Standard Laravel Request Signature
    {
        // 1. Explicitly invoke the Sanctum guard to read optional logins on public routes
        $authuser = auth('sanctum')->user();

        // 2. Fetch data directly for authenticated users to show correct favorited states
        if ($authuser) {
            $favoriteIds = Favorite::where('user_id', $authuser->id)
                ->pluck('listing_id')
                ->toArray();

            $listings = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                ->where('category', 'motorcycles')
                ->orderBy('created_at', 'desc')
                ->take(16)
                ->get();

            $listingsData = $this->mapListingsData($listings, $favoriteIds);
        } else {
            // Shared cache for guests (where is_favorited is always false)
            $listingsData = Cache::remember('home_page_data_guest', 60, function () {
                $listings = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', 'motorcycles')
                    ->orderBy('created_at', 'desc')
                    ->take(16)
                    ->get();

                return $this->mapListingsData($listings, []);
            });
        }

        return response()->json([
            'data' => $listingsData,
        ]);
    }

    protected function mapListingsData($listings, array $favoriteIds)
    {
        return $listings->map(function ($listing) use ($favoriteIds) {
            $user = $listing->user;
            $userStore = $user ? $user->onlinestore : null;

            $totalReviews = $listing->review->count();
            $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 0;

            return [
                'type' => 'listings',
                'id'   => $listing->id,
                'attributes' => [
                    'title'         => $listing->title,
                    'price'         => $listing->price,
                    'currency'      => $listing->currency ?? 'MAD',
                    'per'           => $listing->per ?? 'day',
                    'city'          => $listing->city,
                    'id'            => $listing->id,
                    'phone'         => $listing->phone,
                    'category'      => $listing->category ?? 'motorcycles',
                    'url'           => $listing->url,
                    'picture'       => $listing->picture,
                    'created_at'    => $listing->created_at,
                    'averageRating' => round($averageRating, 1),
                    'is_favorited'  => in_array($listing->id, $favoriteIds),
                    'images' => $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall,
                            'alttext'      => $image->alttext,
                        ];
                    }),
                    'seller' => [
                        'id'            => $user->id ?? null,
                        'name'          => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                        'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                        'created_at'    => $user ? $user->created_at->toIso8601String() : null,
                    ],
                ],
            ];
        })->toArray();
    }
}

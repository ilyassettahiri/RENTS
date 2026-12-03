<?php

namespace App\Http\Controllers\Api\V2\Front\HomeC;

use App\Http\Controllers\Controller; // Changed from JsonApiController to standard Controller
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use App\Models\Listing;
use App\Models\Favorite;
use App\Support\Popularity;
use Illuminate\Support\Facades\DB;

class HomeController extends Controller
{
    /**
     * "Most saved by travellers" (home page): listings saved by at least POPULAR_MIN_SAVES
     * travellers, most saved first, at most POPULAR_SIZE. The row shows on the site only when
     * there are at least 4 of them (home-view.js). The main grid also puts the most saved first.
     */
    public const POPULAR_MIN_SAVES = 2;
    public const POPULAR_SIZE = 8;

    /** Home grid: newest scooters / motorcycles, the most saved first. */
    protected function gridListings()
    {
        return Listing::with(['user.onlinestore', 'review', 'listingsimg'])
            ->leftJoinSub(Popularity::listingSaves(), 'saves', 'saves.id', '=', 'listings.id')
            ->where('listings.category', 'motorcycles')
            ->orderByRaw('coalesce(saves.saves, 0) desc')
            ->orderBy('listings.created_at', 'desc')
            ->select('listings.*', DB::raw('coalesce(saves.saves, 0) as saves'))
            ->take(16)
            ->get();
    }

    /** "Most saved by travellers": every category that has a page (excursions have none). */
    protected function popularListings()
    {
        return Listing::with(['user.onlinestore', 'review', 'listingsimg'])
            ->joinSub(Popularity::listingSaves(), 'saves', 'saves.id', '=', 'listings.id')
            ->where('saves.saves', '>=', self::POPULAR_MIN_SAVES)
            ->where('listings.category', '!=', 'excursions')
            ->orderByDesc('saves.saves')
            ->orderBy('listings.created_at', 'desc')
            ->select('listings.*', 'saves.saves')
            ->take(self::POPULAR_SIZE)
            ->get();
    }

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

            $listingsData = $this->mapListingsData($this->gridListings(), $favoriteIds);
            $popularData = $this->mapListingsData($this->popularListings(), $favoriteIds);
        } else {
            // Shared cache for guests (where is_favorited is always false)
            [$listingsData, $popularData] = Cache::remember('home_page_data_guest_v2', 60, fn () => [
                $this->mapListingsData($this->gridListings(), []),
                $this->mapListingsData($this->popularListings(), []),
            ]);
        }

        return response()->json([
            'data' => $listingsData,
            'popular' => $popularData,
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
                    ...\App\Models\Listing::longStayAttributes($listing), // weekly / monthly price per day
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
                    // travellers who saved it (App\Support\Popularity)
                    'saves'         => (int) ($listing->saves ?? 0),
                    'images' => $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall,
                            'alttext'      => $image->alttext,
                        ];
                    }),
                    'seller' => [
                        'id'            => $user->id ?? null,
                        'name'          => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                        'verified'      => \App\Support\StoreVerification::isVerified($userStore), // badge on the listing card
                        'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                        'created_at'    => $user ? $user->created_at->toIso8601String() : null,
                    ],
                ],
            ];
        })->toArray();
    }
}

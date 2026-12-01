<?php

namespace App\Http\Controllers\Api\V2\Front\ServiceC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Responses\ErrorResponse;
use LaravelJsonApi\Core\Responses\DataResponse;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Illuminate\Support\Facades\Storage;
use App\Enums\ItemStatus;
use Illuminate\Support\Facades\Cache;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

use App\Models\Onlinestore;


use App\Models\Listing;

use App\Models\Favorite;


use App\Models\User;









use App\Models\Surf  ;









use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;
















use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;




class SearchServiceController extends JsonApiController
{



public function getSearchServiceListings(Request $request)
{
    $searchKeyword = $request->query('searchKeyword');
    $page = $request->query('page', 1);
    $perPage = 18; // 6 full rows of 3 on the website (was 16: one card alone on the last row)

    $authuser = Auth::user();

    // 1. If the user is logged in, bypass the cache to evaluate real-time favorites
    if ($authuser) {
        $favoriteIds = Favorite::where('user_id', $authuser->id)
            ->pluck('listing_id')
            ->toArray();

        $listingsData = $this->executeSearchQuery($searchKeyword, $page, $perPage, $favoriteIds, $totalCount);
    } else {
        // 2. If it's a guest, generate a unique cache key based on their search terms and page number
        // Clean up the string to ensure it's safe for cache keys
        $safeKeyword = $searchKeyword ? md5($searchKeyword) : 'all';
        $cacheKey = "search_services_v3_guest_kw_{$safeKeyword}_page_{$page}";

        // Cache the entire formatted payload data structure for 5-10 minutes (300-600 seconds)
        $cachedResult = Cache::remember($cacheKey, 300, function () use ($searchKeyword, $page, $perPage) {
            $totalCount = 0;
            $data = $this->executeSearchQuery($searchKeyword, $page, $perPage, [], $totalCount);

            return [
                'data' => $data,
                'total' => $totalCount,
            ];
        });

        $listingsData = $cachedResult['data'];
        $totalCount = $cachedResult['total'];
    }

    return response()->json([
        'data'       => $listingsData,
        'pagination' => [
            'total'       => $totalCount,
            'perPage'     => $perPage,
            'currentPage' => (int)$page,
            'lastPage'    => (int)ceil($totalCount / $perPage),
        ],
    ]);
}

/**
 * Services in one city (route: searchservice/{city}).
 * Restored: this method was removed in commit 9889d3b0 while the route still used it,
 * so every city services page got a server error. Same logic as getSearchActivitieCity.
 */
public function getSearchServiceCity(Request $request, $city)
{
    $searchKeyword = $request->query('searchKeyword');
    $page = $request->query('page', 1);
    $perPage = 18;

    $authuser = Auth::guard('sanctum')->user() ?? Auth::user();

    if ($authuser) {
        $favoriteIds = Favorite::where('user_id', $authuser->id)
            ->pluck('listing_id')
            ->toArray();

        $listingsData = $this->executeSearchQuery($searchKeyword, $page, $perPage, $favoriteIds, $totalCount, $city);
    } else {
        $safeKeyword = $searchKeyword ? md5($searchKeyword) : 'all';
        $safeCity = strtolower($city);
        $cacheKey = "search_services_v3_guest_city_{$safeCity}_kw_{$safeKeyword}_page_{$page}";

        $cachedResult = Cache::remember($cacheKey, 300, function () use ($searchKeyword, $city, $page, $perPage) {
            $totalCount = 0;
            $data = $this->executeSearchQuery($searchKeyword, $page, $perPage, [], $totalCount, $city);

            return [
                'data' => $data,
                'total' => $totalCount,
            ];
        });

        $listingsData = $cachedResult['data'];
        $totalCount = $cachedResult['total'];
    }

    return response()->json([
        'data'       => $listingsData,
        'pagination' => [
            'total'       => $totalCount,
            'perPage'     => $perPage,
            'currentPage' => (int)$page,
            'lastPage'    => (int)ceil($totalCount / $perPage),
        ],
    ]);
}

/**
 * Isolated query builder helper to prevent repeating formatting logic between auth & guest blocks.
 * $city is optional: null or "morocco" means all cities.
 */
protected function executeSearchQuery($searchKeyword, $page, $perPage, array $favoriteIds, &$totalCount, $city = null)
{
    $query = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
        ->where('category', 'services');

    if (!empty($city) && strtolower($city) !== 'morocco') {
        $query->where('city', $city);
    }

    if (!empty($searchKeyword)) {
        $query->where(function ($q) use ($searchKeyword) {
            $q->where('title', 'like', '%' . $searchKeyword . '%')
              ->orWhere('description', 'like', '%' . $searchKeyword . '%');
        });
    }

    // Most saved by verified travellers first (App\Support\Popularity), then the newest

    $query->select('listings.*', \DB::raw('coalesce(saves.saves, 0) as saves'))

        ->leftJoinSub(\App\Support\Popularity::listingSaves(), 'saves', 'saves.id', '=', 'listings.id')

        ->orderByDesc('saves')

        ->orderBy('listings.created_at', 'desc');

    // Get total count before slicing for manual pagination support in arrays
    $totalCount = $query->count();

    // Fetch the specific page chunk
    $listings = $query->skip(($page - 1) * $perPage)
                      ->take($perPage)
                      ->get();

    return $listings->map(function ($listing) use ($favoriteIds) {
        $user = $listing->user;
        $userStore = $user ? $user->onlinestore : null;

        $totalReviews = $listing->review->count();
        $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 0; // 0 = no reviews yet (it used to fake a 5)

        return [
            'type' => 'listings',
            'id' => $listing->id,
            'attributes' => [
                'title'         => $listing->title,
                'price'         => $listing->price,
                'currency'      => $listing->currency ?? 'MAD',
                'description'   => $listing->description,
                'per'           => $listing->per ?? 'day',
                'city'          => $listing->city,
                'id'            => $listing->id,
                'phone'         => $listing->phone,
                'averageRating' => round($averageRating, 1),
                'totalReviews' => $totalReviews,
                'saves' => (int) ($listing->saves ?? 0), // travellers who saved it (App\Support\Popularity)
                'type'          => $listing->type,
                'category'      => 'services',
                'url'           => $listing->url,
                'created_at'    => $listing->created_at,
                'picture'       => $listing->picture,
                'meta_description'    => $listing->meta_description,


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
                    'verified'      => \App\Support\StoreVerification::isVerified($userStore), // badge on the listing card
                    'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                    'created_at'    => $user ? $user->created_at->toIso8601String() : null,
                ],
            ],
        ];
    })->toArray();
}








}

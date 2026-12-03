<?php

namespace App\Http\Controllers\Api\V2\Front\HomeC;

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



















use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;






use App\Models\Listingsimg;






class SearchController extends JsonApiController
{





        public function getSearchListings(Request $request)
        {
            $authuser = Auth::guard('sanctum')->user();
            $perPage = 18; // 6 full rows of 3 on the website (was 16: one card alone on the last row)
            $favoriteCategories = [];
            $favoriteIds = [];

            // Pre-extract favorite references for authenticated requests
            if ($authuser) {
                $favoriteIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();

                $favoriteCategories = $this->getUserFavoriteMap($authuser->id);
            }

            $query = Listing::with(['user.onlinestore', 'review', 'listingsimg']);

            if ($request->has('searchCategories')) {
                $category = strtolower($request->input('searchCategories'));
                $category = str_replace('-for-rent', '', $category);

                $query->where('category', $category);

                if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {
                    $query->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                }
            } else {
                $searchKeyword = $request->input('searchKeyword');

                if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {
                    $query->where(function($q) use ($searchKeyword, $request) {
                        $q->where('title', 'like', '%' . $searchKeyword . '%')
                        ->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                    });
                } else {
                    $query->where('title', 'like', '%' . $searchKeyword . '%');
                }
            }

            $query->orderBy('created_at', 'desc');
            $listings = $query->paginate($perPage);

            // Convert listing collection into the dynamic structured response mapping
            $listingsData = $listings->map(function ($listing) use ($favoriteIds) {
                $resource = $this->transformListingToResource($listing);
                $resource['attributes']['is_favorited'] = in_array($listing->id, $favoriteIds);
                return $resource;
            })->toArray();

            $responseData = [
                'data' => $listingsData,
                'pagination' => [
                    'total'       => $listings->total(),
                    'perPage'     => $listings->perPage(),
                    'currentPage' => $listings->currentPage(),
                    'lastPage'    => $listings->lastPage(),
                ],
            ];

            if ($authuser) {
                $responseData['favorites'] = $favoriteCategories;
            }

            return response()->json($responseData);
        }


        public function getSearchCity(Request $request, $city)
        {
            $searchKeyword = $request->query('searchKeyword');
            $page = $request->query('page', 1);
            $perPage = 18;

            $authuser = Auth::guard('sanctum')->user();
            $favoriteCategories = [];
            $favoriteIds = [];

            if ($authuser) {
                $favoriteIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();

                $favoriteCategories = $this->getUserFavoriteMap($authuser->id);
            }

            $query = Listing::with(['user.onlinestore', 'review', 'listingsimg']);

            if (strtolower($city) === 'morocco') {
                if ($searchKeyword) {
                    $query->where(function ($q) use ($searchKeyword) {
                        $q->where('title', 'like', '%' . $searchKeyword . '%')
                        ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                    });
                }
            } else {
                $query->where('city', $city);
                if ($searchKeyword) {
                    $query->where(function ($q) use ($searchKeyword) {
                        $q->where('title', 'like', '%' . $searchKeyword . '%')
                        ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                    });
                }
            }

            // Filter out internal non-rental structural areas
            $query->whereNotIn('category', ['services', 'jobs', 'restaurants']);
            // Most saved by verified travellers first (App\Support\Popularity), then the newest
            $query->select('listings.*', \DB::raw('coalesce(saves.saves, 0) as saves'))
                ->leftJoinSub(\App\Support\Popularity::listingSaves(), 'saves', 'saves.id', '=', 'listings.id')
                ->orderByDesc('saves')
                ->orderBy('listings.created_at', 'desc');

            $listings = $query->paginate($perPage, ['*'], 'page', $page);

            // Map through resources dynamically applying the user favorited tracking flags
            $listingsData = $listings->map(function ($listing) use ($favoriteIds) {
                $resource = $this->transformListingToResource($listing);
                $resource['attributes']['is_favorited'] = in_array($listing->id, $favoriteIds);
                return $resource;
            })->toArray();

            $responseData = [
                'data' => $listingsData,
                'pagination' => [
                    'total'       => $listings->total(),
                    'perPage'     => $listings->perPage(),
                    'currentPage' => $listings->currentPage(),
                    'lastPage'    => $listings->lastPage(),
                ],
            ];

            if ($authuser) {
                $responseData['favorites'] = $favoriteCategories;
            }

            return response()->json($responseData);
        }


        public function getSearchCategory(Request $request, $city, $category)
        {
            $page = $request->query('page', 1);
            $perPage = 18;

            // The keyword was ignored here: searching "honda" on a category page returned every
            // listing. Same matching as getSearchCity and the activities/tours/services searches.
            $searchKeyword = trim((string) $request->query('searchKeyword', ''));
            $safeKeyword = $searchKeyword !== '' ? md5($searchKeyword) : 'all';

            $cacheKey = "search_category_v3_{$city}_{$category}_kw_{$safeKeyword}_page_{$page}";

            // 1. Fetch base results out of cache
            $cachedPayload = Cache::remember($cacheKey, 60, function () use ($city, $category, $perPage, $page, $searchKeyword) {
                $query = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', $category);

                if (strtolower($city) !== 'morocco') {
                    $query->where('city', 'like', '%' . $city . '%');
                }

                if ($searchKeyword !== '') {
                    $query->where(function ($q) use ($searchKeyword) {
                        $q->where('title', 'like', '%' . $searchKeyword . '%')
                          ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                    });
                }

                // Most saved by verified travellers first (App\Support\Popularity), then the newest. The
                // site's "Most saved" sort (the default) is this order; other sorts load every page.
                $query->select('listings.*', \DB::raw('coalesce(saves.saves, 0) as saves'))
                    ->leftJoinSub(\App\Support\Popularity::listingSaves(), 'saves', 'saves.id', '=', 'listings.id')
                    ->orderByDesc('saves')
                    ->orderBy('listings.created_at', 'desc');
                $listings = $query->paginate($perPage, ['*'], 'page', $page);

                $listingsData = $listings->map(function ($listing) {
                    return $this->transformListingToResource($listing);
                })->toArray(); // Converted to array safely for nested mutation below

                return [
                    'data' => $listingsData,
                    'pagination' => [
                        'total'       => $listings->total(),
                        'perPage'     => $listings->perPage(),
                        'currentPage' => $listings->currentPage(),
                        'lastPage'    => $listings->lastPage(),
                    ],
                ];
            });

            // 2. Dynamically map 'is_favorited' boolean onto listings based on user auth state
            $authuser = Auth::guard('sanctum')->user();
            $favoriteIds = [];

            if ($authuser) {
                $favoriteIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();

                // Keep your backwards-compatible fallback mapping array for safety if the frontend expects it
                $cachedPayload['favorites'] = $this->getUserFavoriteMap($authuser->id);
            }

            // 3. Inject the explicit boolean flag onto each listing's attribute block
            foreach ($cachedPayload['data'] as &$item) {
                $item['attributes']['is_favorited'] = in_array($item['id'], $favoriteIds);
            }

            return response()->json($cachedPayload);
        }

        /**
         * Transforms a unified listing item into JSON:API matching format payload
         */
        protected function transformListingToResource($listing)
        {
            $user = $listing->user;
            $userStore = $user ? $user->onlinestore : null;

            $totalReviews = $listing->review->count();
            $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 0; // 0 = no reviews yet (it used to fake a 5)

            return [
                'type' => 'listings',
                'id'   => $listing->id,
                'attributes' => [
                    'title'         => $listing->title,
                    'price'         => $listing->price,
                    ...\App\Models\Listing::longStayAttributes($listing), // weekly / monthly price per day
                    'currency'      => $listing->currency ?? 'MAD',
                    'description'   => $listing->description,
                    'per'           => $listing->per ?? 'day',
                    'city'          => $listing->city,
                    'id'            => $listing->id,
                    'phone'         => $listing->phone,
                    'averageRating' => round($averageRating, 1),
                    'totalReviews' => $totalReviews,
                    // travellers who saved it (App\Support\Popularity); 0 where the query doesn't count them
                    'saves'         => (int) ($listing->saves ?? 0),
                    'category'      => $listing->category,
                    'url'           => $listing->url,
                    'created_at'    => $listing->created_at,
                    'picture'       => $listing->picture,
                    'meta_description'    => $listing->meta_description,


                    // Default to false within cache storage state
                    'is_favorited'  => false,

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
        }

       protected function getUserFavoriteMap($userId)
        {
            // Directly pluck the listing IDs as an array of integers
            return Favorite::where('user_id', $userId)
                ->pluck('listing_id')
                ->map(fn($id) => (int)$id) // Ensures type safety on the frontend
                ->toArray();
        }





}

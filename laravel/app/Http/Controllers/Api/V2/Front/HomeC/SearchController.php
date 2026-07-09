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
            $authuser = Auth::user();
            $perPage = 16;
            $favoriteCategories = [];

            // Pre-extract favorite references for authenticated requests
            if ($authuser) {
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

            $listingsData = $listings->map(function ($listing) {
                return $this->transformListingToResource($listing);
            });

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
            $perPage = 16;

            $authuser = Auth::user();
            $favoriteCategories = [];

            if ($authuser) {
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
            $query->orderBy('created_at', 'desc');

            $listings = $query->paginate($perPage, ['*'], 'page', $page);

            $listingsData = $listings->map(function ($listing) {
                return $this->transformListingToResource($listing);
            });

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
            $category = str_replace('-for-rent', '', $category);
            $page = $request->query('page', 1);
            $perPage = 16;

            $cacheKey = "search_category_{$city}_{$category}_page_{$page}";

            // Execute standard payload structural compilation inside caching rules
            $cachedPayload = Cache::remember($cacheKey, 60, function () use ($city, $category, $perPage, $page) {
                $query = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', $category);

                if (strtolower($city) !== 'morocco') {
                    $query->where('city', 'like', '%' . $city . '%');
                }

                $query->orderBy('created_at', 'desc');
                $listings = $query->paginate($perPage, ['*'], 'page', $page);

                $listingsData = $listings->map(function ($listing) {
                    return $this->transformListingToResource($listing);
                });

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

            $authuser = Auth::user();
            if ($authuser) {
                $cachedPayload['favorites'] = $this->getUserFavoriteMap($authuser->id);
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
            $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 5;

            return [
                'type' => 'listings',
                'id'   => $listing->id,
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
                    'category'      => $listing->category,
                    'url'           => $listing->url,
                    'created_at'    => $listing->created_at,
                    'picture'       => $listing->picture,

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
        }

        /**
         * Returns backward compatible listing array references mapping down into standard structure
         */
        protected function getUserFavoriteMap($userId)
        {
            $favorites = Favorite::where('user_id', $userId)->get();
            $favoriteCategories = [];

            // Reads modern polymorphic references directly down to map legacy layouts safely
            foreach ($favorites as $fav) {
                $listingId = $fav->listing_id;
                $category = $fav->listing_category ?? ($fav->listing ? $fav->listing->category : 'cars');

                if ($listingId) {
                    $favoriteCategories[] = [
                        'category' => $category,
                        'id'       => $listingId,
                    ];
                }
            }

            return $favoriteCategories;
        }





}

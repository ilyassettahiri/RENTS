<?php

namespace App\Http\Controllers\Api\V2\Front\TourC;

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



class SearchTourController extends JsonApiController
{



        public function getSearchTourListings(Request $request)
        {
            $searchKeyword = $request->query('searchKeyword');
            $page = $request->query('page', 1);
            $perPage = 18; // 6 full rows of 3 on the website (was 16: one card alone on the last row)

            $authuser = Auth::user();

            if ($authuser) {
                $favoriteIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();

                $listingsData = $this->executeTourSearchQuery($searchKeyword, null, $page, $perPage, $favoriteIds, $totalCount);
            } else {
                $safeKeyword = $searchKeyword ? md5($searchKeyword) : 'all';
                $cacheKey = "search_tours_v3_guest_kw_{$safeKeyword}_page_{$page}";

                $cachedResult = Cache::remember($cacheKey, 300, function () use ($searchKeyword, $page, $perPage) {
                    $totalCount = 0;
                    $data = $this->executeTourSearchQuery($searchKeyword, null, $page, $perPage, [], $totalCount);

                    return [
                        'data'  => $data,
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

        public function getSearchTourCity(Request $request, $city)
        {
            $searchKeyword = $request->query('searchKeyword');
            $page = $request->query('page', 1);
            $perPage = 18;

            $authuser = Auth::user();

            if ($authuser) {
                $favoriteIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();

                $listingsData = $this->executeTourSearchQuery($searchKeyword, $city, $page, $perPage, $favoriteIds, $totalCount);
            } else {
                $safeKeyword = $searchKeyword ? md5($searchKeyword) : 'all';
                $safeCity = strtolower($city);
                $cacheKey = "search_tours_v3_guest_city_{$safeCity}_kw_{$safeKeyword}_page_{$page}";

                $cachedResult = Cache::remember($cacheKey, 300, function () use ($searchKeyword, $city, $page, $perPage) {
                    $totalCount = 0;
                    $data = $this->executeTourSearchQuery($searchKeyword, $city, $page, $perPage, [], $totalCount);

                    return [
                        'data'  => $data,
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
         * Core query worker engine supporting shared schema normalization for tour structures
         */
        protected function executeTourSearchQuery($searchKeyword, $city = null, $page = 1, $perPage = 18, array $favoriteIds = [], &$totalCount = 0)
        {
            $query = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                ->where('category', 'tours');

            // Filter down by city context safely unless global wildcards match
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

            $totalCount = $query->count();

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
                        'totalReviews' => $totalReviews,
                        'saves' => (int) ($listing->saves ?? 0), // travellers who saved it (App\Support\Popularity)
                        'type'          => $listing->type,
                        'category'      => 'tours',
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

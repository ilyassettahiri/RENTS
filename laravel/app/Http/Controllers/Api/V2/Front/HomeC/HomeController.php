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



use App\Models\Listing;
use App\Models\Onlinestore;

use App\Models\Apartment  ;

use App\Models\Surf  ;



use App\Models\Activity  ;


use App\Models\Favorite;
use App\Models\User;

use App\Models\Velo;
use App\Models\Moto;


use App\Models\Villa;


use App\Models\Car;
use App\Models\Article;




class HomeController extends JsonApiController
{





      public function index(JsonApiRoute $route, Store $store)
    {
        $authuser = Auth::user();

        // 1. Fetch data from cache for guests, or execute query directly for auth users to handle personalized favorited states.
        if ($authuser) {
            // 🔍 Fixed: Removed ->where('category', ...) since the column no longer exists in your favorites schema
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
                    'category'      => $listing->category ?? 'motorcycles', // Fallback cleanly to the target database field
                    'url'           => $listing->url,
                    'picture'       => $listing->picture,
                    'created_at'    => $listing->created_at,
                    'averageRating' => round($averageRating, 1),

                    // Pure boolean flag matched natively inside React frontend architecture now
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

<?php

namespace App\Http\Controllers\Api\V2\Front\ActivitieC;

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


use App\Models\Onlinestore;
use App\Models\Activity  ;
use App\Models\Activitiesimg  ;

use App\Models\Listing;

use App\Models\User;


use App\Models\Favorite;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;





use App\Models\Mobilier;




class ActivitieController extends JsonApiController
{



    // Plain route GET /api/v2/<name>: it required a JSON:API route object, so every call answered



    // 500. Optional now (a JSON:API route would still pass them).



    public function index(?JsonApiRoute $route = null, ?Store $store = null)
    {
        $authuser = Auth::guard('sanctum')->user();

        // 1. Process authenticated users dynamically to ensure personalized is_favorited booleans
        if ($authuser) {
            $favoriteIds = Favorite::where('user_id', $authuser->id)
                ->pluck('listing_id')
                ->toArray();

            $listings = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                ->where('category', 'activities')
                ->orderBy('created_at', 'desc')
                ->take(16)
                ->get();

            $listingsData = $this->mapListingsData($listings, $favoriteIds);
        } else {
            // 2. Shared cache for non-logged-in guest sessions (is_favorited always false)
            $listingsData = Cache::remember('activities_index_data_guest', 60, function () {
                $listings = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', 'activities')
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
                    'category'      => 'activities',
                    'url'           => $listing->url,
                    'picture'       => $listing->picture,
                    'created_at'    => $listing->created_at,
                    'averageRating' => round($averageRating, 1),

                    // Map plain boolean checking standard directly into response nodes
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

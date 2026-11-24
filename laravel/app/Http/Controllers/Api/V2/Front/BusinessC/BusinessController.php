<?php

namespace App\Http\Controllers\Api\V2\Front\BusinessC;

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


use App\Models\Review;

use App\Models\Onlinestore;

use App\Models\Favoritestore;

use App\Models\User;



use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;





use App\Models\Service;




class BusinessController extends JsonApiController
{


    /**
     * GET /api/v2/business: the site's store list (/fr/stores, /en/stores), and the JSON:API
     * resource "businesslists". It answered 500 on every call of the plain route: the function
     * required a JSON:API route object, which only the JSON:API route provides. Both are optional
     * now (the JSON:API route still passes them). Also removed: a favourites block that used an undefined variable (and could not
     * run anyway, this public route doesn't know who is signed in), and a crash when a store's owner
     * account is missing. Only approved stores are listed (HidePausedListings::STORE_SCOPE).
     */
    public function index(?JsonApiRoute $route = null, ?Store $store = null)
    {
        $responseData = Cache::remember('business_index_data', 60, function () {
            $stores = Onlinestore::with('user:id,name,profile_image,created_at')
                ->withCount('review')
                ->withAvg('review', 'rating')
                ->orderByDesc('created_at')
                ->get();

            return [
                'data' => $stores->map(fn (Onlinestore $business) => [
                    'type' => 'business',
                    'id' => $business->id,
                    'attributes' => [
                        'name' => (string) $business->name,
                        // the page filters with .includes() / .toLowerCase(): never null
                        'description' => (string) $business->description,
                        'city' => (string) $business->city,
                        'id' => $business->id,
                        'phone' => $business->phone,
                        'category' => $business->type,
                        'totalReviews' => (int) $business->review_count,
                        'averageRating' => round((float) ($business->review_avg_rating ?? 0), 1),
                        'url' => $business->url,
                        'created_at' => $business->created_at,
                        'picture' => $business->picture,
                        'profile' => $business->profile_picture,
                        'seller' => $business->user ? [
                            'name' => $business->user->name,
                            'id' => $business->user->id,
                            'profile_image' => $business->user->profile_image,
                            'created_at' => $business->user->created_at?->toIso8601String(),
                        ] : null,
                    ],
                ])->values(),
            ];
        });

        return response()->json($responseData);
    }

}

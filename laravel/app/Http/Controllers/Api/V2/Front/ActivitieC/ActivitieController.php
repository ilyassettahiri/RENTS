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



    public function index(JsonApiRoute $route, Store $store)
    {

      \Illuminate\Support\Facades\Log::info('hitting activities index controller');

            $responseData = Cache::remember('activities_index_data', 60, function () {


                                    $listings = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                                        ->where('category', 'activities') // 🏍️ Filter the centralized table here
                                        ->orderBy('created_at', 'desc')
                                        ->take(16)
                                        ->get();

                                $listingsData = $listings->map(function ($listing) {
                                    $user = $listing->user;
                                    $userStore = $user ? $user->onlinestore : null;

                                    // 📊 Aggregate review calculations
                                    $totalReviews = $listing->review->count();
                                    $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 0;

                                    return [
                                        'type' => 'listings', // Consistent structural fallback type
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

                                            // Map polymorphic or generic gallery relationships
                                            'images' => $listing->listingsimg->map(function ($image) {
                                                return [
                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext'      => $image->alttext,
                                                ];
                                            }),

                                            // Merchant Profile Data Block
                                            'seller' => [
                                                'id'            => $user->id ?? null,
                                                'name'          => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                                                'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                                                'created_at'    => $user ? $user->created_at->toIso8601String() : null,
                                            ],
                                        ],
                                    ];
                                });

                                return [
                                    'data' => $listingsData,
                                ];
            });






                    $authuser = Auth::user();



                    if ($authuser) {
                                $favorites = Favorite::where('user_id', $authuser->id)->get();

                                // 🌟 Simplified structure mapping directly to the polymorphic global table model
                                $favoriteCategories = $favorites->map(function ($favorite) {
                                    return [
                                        'category' => $favorite->category ?? 'activities',
                                        'id'       => $favorite->listing_id, // Refactored table reference matching your unified schema
                                    ];
                                })->toArray();

                                $responseData['favorites'] = $favoriteCategories;
                    }




                    return response()->json($responseData);






    }

}

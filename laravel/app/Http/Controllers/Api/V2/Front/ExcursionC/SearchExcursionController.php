<?php

namespace App\Http\Controllers\Api\V2\Front\ExcursionC;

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



use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

use App\Models\Onlinestore;


use App\Models\Listing;

use App\Models\Favorite;


use App\Models\User;









use App\Models\Surf  ;







use App\Models\Camera  ;

use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;








use App\Models\Electricaltool  ;

use App\Models\Mechanicaltool  ;





use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;




class SearchExcursionController extends JsonApiController
{



    public function getSearchExcursionListings(Request $request)
    {



        $searchKeyword = $request->query('searchKeyword');

        $page = $request->query('page', 1);


        $perPage = 16;

        $authuser = Auth::user();

        $favoriteIds = [];




        if ($authuser) {
            $favorites = Favorite::where('user_id', $authuser->id)->get();

            // 🌟 Updated to use your unified dynamic database schema reference (listing_id)
            $favoriteIds = $favorites->map(function ($favorite) {
                return [
                    'category' => $favorite->category ?? 'listing',
                    'id'       => $favorite->listing_id,
                ];
            })->toArray();
        }









        // 🌍 Querying your centralized table filtered strictly down to excursions
        $query = Listing::with(['user.onlinestore', 'review', 'listingsimg'])
            ->where('category', 'excursions');

        if (!empty($searchKeyword)) {
            $query->where('title', 'like', '%' . $searchKeyword . '%');
        }

        $query->orderBy('created_at', 'desc');

        $listings = $query->paginate($perPage, ['*'], 'page', $page);

        $listingsData = $listings->map(function ($listing) {
            $user = $listing->user;
            $userStore = $user ? $user->onlinestore : null;

            // 📊 Aggregate review calculations
            $totalReviews = $listing->review->count();
            $averageRating = $totalReviews > 0 ? $listing->review->avg('rating') : 5; // Default fallback matching your logic

            return [
                'type' => 'listings', // Matches structural consistency key
                'id' => $listing->id,
                'attributes' => [
                    'title' => $listing->title,
                    'price' => $listing->price,
                    'currency' => $listing->currency ?? 'MAD',
                    'description' => $listing->description,
                    'per' => $listing->per ?? 'day',
                    'city' => $listing->city,
                    'id' => $listing->id,
                    'phone' => $listing->phone,
                    'averageRating' => round($averageRating, 1),
                    'type' => $listing->type, // Dynamic subtype string fallback
                    'category' => 'excursions',
                    'url' => $listing->url,
                    'created_at' => $listing->created_at,
                    'picture' => $listing->picture,

                    // Maps polymorphic images out of the unified gallery relationship
                    'images' => $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall,
                            'alttext' => $image->alttext,
                        ];
                    }),

                    // Merchant Profile Data Block
                    'seller' => [
                        'id' => $user->id ?? null,
                        'name' => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                        'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                        'created_at' => $user ? $user->created_at->toIso8601String() : null,
                    ],
                ],
            ];
        });

        $responseData = [
            'data' => $listingsData,
            'pagination' => [
                'total' => $listings->total(),
                'perPage' => $listings->perPage(),
                'currentPage' => $listings->currentPage(),
                'lastPage' => $listings->lastPage(),
            ],
        ];

        if (!empty($favoriteIds)) {
            $responseData['favorites'] = $favoriteIds;
        }

        return response()->json($responseData);








    }





    public function getSearchExcursionCity(Request $request, $city)
    {


            // Retrieve the searchKeyword from the request query parameters
            $searchKeyword = $request->query('searchKeyword');

            $page = $request->query('page', 1);


            $perPage = 16;

            $authuser = Auth::user();

            $favoriteIds = [];




            if ($authuser) {
                $favorites = Favorite::where('user_id', $authuser->id)->get();

                // Create an array of objects containing the category 'excursions' and the corresponding service IDs
                $favoriteIds = $favorites->pluck('excursion_id')->filter()->map(function ($serviceId) {
                    return [
                        'category' => 'excursions', // Hardcode 'excursions' as the category
                        'id' => $serviceId,       // The ID of the service
                    ];
                })->values()->toArray(); // Use values() to reindex the array correctly
            }




            $query = Excursion::query();

            if ($city === 'morocco') {



                $query->where(function ($q) use ($searchKeyword) {
                    $q->where('title', 'like', '%' . $searchKeyword . '%')
                      ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                });



            } else {



                if ($searchKeyword) {
                    $query->where('city', $city)
                        ->where(function ($q) use ($searchKeyword) {
                            $q->where('title', 'like', '%' . $searchKeyword . '%')
                              ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                        });
                } else {
                    // Case when only city is specified, fetch all listings for that city
                    $query->where('city', $city);
                }

            }

            $query->orderBy('created_at', 'desc');



            $services = $query->paginate($perPage, ['*'], 'page', $page);






            $servicesData = $services->map(function ($service) {
                $user = User::where('id', $service->user_id)->first();
                $userStore = Onlinestore::where('user_id', $user->id)->first();


                $reviews = $service->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                $totalReviews = $reviews->count();
                $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews


                return [
                    'type' => 'excursions',
                    'id' => $service->id,
                    'attributes' => [
                        'title' => $service->title,
                        'price' => $service->price,
                        'currency' => $service->currency,
                        'description' => $service->description,

                        'per' => $service->per,
                        'city' => $service->city,
                        'id' => $service->id,

                        'phone' => $service->phone,
                        'averageRating' => $averageRating, // Include average rating
                        'type' => $service->type,


                        'category' => 'excursions',
                        'url' => $service->url,
                        'created_at' => $service->created_at,
                        'picture' => $service->picture,

                        'images' => Excursionsimg::where('excursion_id', $service->id)->get()->map(function ($image) {
                            return [

                                'picturesmall' => $image->picturesmall,
                                'alttext' => $image->alttext,
                            ];
                        }),

                        'seller' => [
                            'name' => $userStore ? $userStore->name : $user->name,
                            'id' => $user->id,

                            'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                            'created_at' => $user->created_at->toIso8601String(),

                        ],



                    ],
                ];
            });




            // Ensure JSON:API compliance
            $responseData = [
                'data' => $servicesData,
                'pagination' => [
                    'total' => $services->total(),
                    'perPage' => $services->perPage(),
                    'currentPage' => $services->currentPage(),
                    'lastPage' => $services->lastPage(),
                ],
            ];

            // Conditionally add 'favorites' key if user is authenticated
            if (isset($favoriteIds)) {
                $responseData['favorites'] = $favoriteIds;
            }

            return response()->json($responseData);








    }









    public function getSearchExcursionType(Request $request, $city, $type)
    {


            // Retrieve the searchKeyword from the request query parameters
            $searchKeyword = $request->query('searchKeyword');

            $page = $request->query('page', 1);


            $perPage = 16;

            $authuser = Auth::user();

            $favoriteIds = [];




            if ($authuser) {
                $favorites = Favorite::where('user_id', $authuser->id)->get();

                // Create an array of objects containing the category 'excursions' and the corresponding service IDs
                $favoriteIds = $favorites->pluck('excursion_id')->filter()->map(function ($serviceId) {
                    return [
                        'category' => 'excursions', // Hardcode 'excursions' as the category
                        'id' => $serviceId,       // The ID of the service
                    ];
                })->values()->toArray(); // Use values() to reindex the array correctly
            }




            $query = Service::query();

            if ($city === 'morocco') {



                $query->where(function ($q) use ($searchKeyword) {
                    $q->where('title', 'like', '%' . $searchKeyword . '%')
                      ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                });



            } else {



                if ($searchKeyword) {
                    $query->where('city', $city)
                        ->where(function ($q) use ($searchKeyword) {
                            $q->where('title', 'like', '%' . $searchKeyword . '%')
                              ->orWhere('description', 'like', '%' . $searchKeyword . '%');
                        });
                } else {
                    // Case when only city is specified, fetch all listings for that city
                    $query->where('city', $city);
                }

            }

            $query->orderBy('created_at', 'desc');



            $services = $query->paginate($perPage, ['*'], 'page', $page);






            $servicesData = $services->map(function ($service) {
                $user = User::where('id', $service->user_id)->first();
                $userStore = Onlinestore::where('user_id', $user->id)->first();


                $reviews = $service->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                $totalReviews = $reviews->count();
                $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews


                return [
                    'type' => 'excursions',
                    'id' => $service->id,
                    'attributes' => [
                        'title' => $service->title,
                        'price' => $service->price,
                        'currency' => $service->currency,
                        'description' => $service->description,

                        'per' => $service->per,
                        'city' => $service->city,
                        'id' => $service->id,

                        'phone' => $service->phone,
                        'averageRating' => $averageRating, // Include average rating
                        'type' => $service->type,


                        'category' => 'excursions',
                        'url' => $service->url,
                        'created_at' => $service->created_at,
                        'picture' => $service->picture,

                        'images' => Excursionsimg::where('excursion_id', $service->id)->get()->map(function ($image) {
                            return [

                                'picturesmall' => $image->picturesmall,
                                'alttext' => $image->alttext,
                            ];
                        }),

                        'seller' => [
                            'name' => $userStore ? $userStore->name : $user->name,
                            'id' => $user->id,

                            'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                            'created_at' => $user->created_at->toIso8601String(),

                        ],



                    ],
                ];
            });




            // Ensure JSON:API compliance
            $responseData = [
                'data' => $servicesData,
                'pagination' => [
                    'total' => $services->total(),
                    'perPage' => $services->perPage(),
                    'currentPage' => $services->currentPage(),
                    'lastPage' => $services->lastPage(),
                ],
            ];

            // Conditionally add 'favorites' key if user is authenticated
            if (isset($favoriteIds)) {
                $responseData['favorites'] = $favoriteIds;
            }

            return response()->json($responseData);





    }


}

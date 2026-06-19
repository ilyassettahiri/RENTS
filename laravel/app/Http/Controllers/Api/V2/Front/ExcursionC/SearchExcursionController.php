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


use App\Models\Maison  ;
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











use App\Models\Surfsimg;




use App\Models\Camerasimg;

use App\Models\Toursimg;

use App\Models\Excursionsimg;




















use App\Models\Apartmentsimg;



use App\Models\Riadsimg;

use App\Models\Villasimg;

use App\Models\Activitiesimg;






use App\Models\Electricaltoolsimg;

use App\Models\Mechanicaltoolsimg;



use App\Models\Servicesimg;

use App\Models\Boatsimg;

use App\Models\Caravansimg;
use App\Models\Carsimg;

use App\Models\Motosimg;
use App\Models\Scootersimg;
use App\Models\Taxiaeroportsimg;
use App\Models\Transportationsimg;
use App\Models\Velosimg;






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

            // Create an array of objects containing the category 'excursions' and the corresponding service IDs
            $favoriteIds = $favorites->pluck('excursion_id')->filter()->map(function ($serviceId) {
                return [
                    'category' => 'excursions', // Hardcode 'excursions' as the category
                    'id' => $serviceId,       // The ID of the service
                ];
            })->values()->toArray(); // Use values() to reindex the array correctly
        }










        if ($request->has('searchCategories')) {

            $category = strtolower($request->input('searchCategories'));




            $query = Excursion::query();



            // Apply location search if present
            if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {

                $query->where('city', 'like', '%' . $request->input('searchLocation') . '%');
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
                        'jobtype' => $service->type,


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





        } else {


            $query = Excursion::query();

            if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {

                Log::info('Search Location:', ['location' => $request->input('searchLocation')]);

                $query->where(function($q) use ($request) {
                    $q->where('title', 'like', '%' . $request->input('searchKeyword') . '%')
                      ->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                });
            } else {
                $query->where('title', 'like', '%' . $request->input('searchKeyword') . '%');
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
                        'jobtype' => $service->type,


                        'category' => 'excursions',
                        'url' => $service->url,
                        'created_at' => $service->created_at,
                        'picture' => $service->picture,

                        'images' => $service->servicesimg->map(function ($image) {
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
                        'jobtype' => $service->type,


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
                        'jobtype' => $service->type,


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

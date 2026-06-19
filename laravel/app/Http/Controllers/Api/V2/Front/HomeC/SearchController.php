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



use App\Models\Listingsimg;





use App\Models\Electricaltoolsimg;

use App\Models\Mechanicaltoolsimg;




use App\Models\Boatsimg;

use App\Models\Caravansimg;
use App\Models\Carsimg;

use App\Models\Motosimg;
use App\Models\Scootersimg;
use App\Models\Taxiaeroportsimg;
use App\Models\Transportationsimg;
use App\Models\Velosimg;






class SearchController extends JsonApiController
{


        // Mapping function for category to image model
        private function getImageModel($category)
        {
            $mapping = [

                'surf' => Surfsimg::class,
                'cameras' => Camerasimg::class,

                'tours' => toursimg::class,
                'apartments' => Apartmentsimg::class,
                'riads' => Riadsimg::class,
                'villas' => Villasimg::class,
                'activities' => Activitiesimg::class,
                'electrical-tools' => Electricaltoolsimg::class,
                'mechanical-tools' => Mechanicaltoolsimg::class,

                'boats' => Boatsimg::class,
                'caravans' => Caravansimg::class,
                'cars' => Carsimg::class,
                'motorcycles' => Motosimg::class,
                'scooters' => Scootersimg::class,
                'airport-taxis' => Taxiaeroportsimg::class,
                'transportation' => Transportationsimg::class,
                'bicycles' => Velosimg::class,
            ];

            return $mapping[$category] ?? null;
        }



        public function getSearchListings(Request $request)
        {



            $authuser = Auth::user();

            $perPage = 16;

            if ($authuser) {
                $favorites = Favorite::where('user_id', $authuser->id)->get();

                // Create an associative array of category names and their respective IDs
                $categories = [
                    'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                    'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                    'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                    'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                    'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                    'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                    'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                    'mechanical-tools' => array_filter($favorites->pluck('mechanicaltool_id')->toArray()),
                    'boats' => array_filter($favorites->pluck('boat_id')->toArray()),
                    'caravans' => array_filter($favorites->pluck('caravan_id')->toArray()),
                    'cars' => array_filter($favorites->pluck('car_id')->toArray()),
                    'motorcycles' => array_filter($favorites->pluck('moto_id')->toArray()),
                    'scooters' => array_filter($favorites->pluck('scooter_id')->toArray()),
                    'airport-taxis' => array_filter($favorites->pluck('taxiaeroport_id')->toArray()),
                    'transportation' => array_filter($favorites->pluck('transportation_id')->toArray()),
                    'bicycles' => array_filter($favorites->pluck('velo_id')->toArray()),
                ];

                // Flatten the array to return an array of category names and their corresponding listing IDs
                $favoriteCategories = [];
                foreach ($categories as $categoryy => $ids) {
                    foreach ($ids as $id) {
                        $favoriteCategories[] = [
                            'category' => $categoryy,
                            'id' => $id,
                        ];
                    }
                }

            }







            if ($request->has('searchCategories')) {

                $category = strtolower($request->input('searchCategories'));

                $category = str_replace('-for-rent', '', $category);


                $query = match($category) {
                    'surf' => Surf::query(),
                    'cameras' => Camera::query(),
                    'tours' => Tour::query(),
                    'apartments' => Apartment::query(),
                    'riads' => Riad::query(),
                    'villas' => Villa::query(),
                    'activities' => Activity::query(),
                    'electrical-tools' => Electricaltool::query(),
                    'mechanical-tools' => Mechanicaltool::query(),

                    'boats' => Boat::query(),
                    'caravans' => Caravan::query(),
                    'cars' => Car::query(),
                    'motorcycles' => Moto::query(),
                    'scooters' => Scooter::query(),
                    'airport-taxis' => Taxiaeroport::query(),
                    'transportation' => Transportation::query(),
                    'bicycles' => Velo::query(),

                };




                // Apply location search if present
                if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {

                    $query->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                }

                $query->orderBy('created_at', 'desc');


                $listings = $query->paginate($perPage);



                $listingsData = $listings->map(function ($listing) use ($category) {

                    $user = User::where('id', $listing->user_id)->first();
                    $userStore = Onlinestore::where('user_id', $user->id)->first();


                    $imageModel = $this->getImageModel($category);


                        // Define a mapping between category names and their foreign key column names
                    $categoryColumnMap = [

                        'surf' => 'surf_id',

                        'cameras' => 'camera_id',

                        'tours' => 'tour_id',
                        'apartments' => 'apartment_id',
                        'riads' => 'riad_id',
                        'villas' => 'villa_id',
                        'activities' => 'activity_id',
                        'electrical-tools' => 'electricaltool_id',
                        'mechanical-tools' => 'mechanicaltool_id',
                        'boats' => 'boat_id',
                        'caravans' => 'caravan_id',
                        'cars' => 'car_id',
                        'motorcycles' => 'moto_id',
                        'scooters' => 'scooter_id',
                        'airport-taxis' => 'taxiaeroport_id',
                        'transportation' => 'transportation_id',
                        'bicycles' => 'velo_id',
                    ];

                    // Use the mapped column name
                    $categoryIdColumn = $categoryColumnMap[$category] ?? null;

                    $images = $imageModel && $categoryIdColumn ? $imageModel::where($categoryIdColumn, $listing->id)->get()->map(function ($image) {
                        return [

                            'picturesmall' => $image->picturesmall,
                            'alttext' => $image->alttext,
                        ];
                    }) : [];


                    $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                    $totalReviews = $reviews->count();
                    $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews


                    return [
                        'type' => 'listings',
                        'id' => $listing->id,
                        'attributes' => [
                            'title' => $listing->title,
                            'price' => $listing->price,
                            'currency' => $listing->currency,
                            'per' => $listing->per,
                            'city' => $listing->city,
                            'id' => $listing->id,

                            'phone' => $listing->phone,

                            'averageRating' => $averageRating, // Include average rating

                            'category' => $category,
                            'url' => $listing->url,
                            'created_at' => $listing->created_at,
                            'picture' => $listing->picture,
                            'images' => $images,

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
                        'data' => $listingsData,
                    ];

                    // Conditionally add 'favorites' key if user is authenticated
                    if (isset($favoriteCategories)) {
                        $responseData['favorites'] = $favoriteCategories;
                    }

                    return response()->json($responseData);





            } else {



                $query = Listing::query();

                if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {
                    $query->where(function($q) use ($request) {
                        $q->where('title', 'like', '%' . $request->input('searchKeyword') . '%')
                        ->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                    });
                } else {
                    $query->where('title', 'like', '%' . $request->input('searchKeyword') . '%');
                }



                $query->orderBy('created_at', 'desc');


                $listings = $query->paginate($perPage);

                $listingsData = $listings->map(function ($listing) {

                    $user = User::where('id', $listing->user_id)->first();
                    $userStore = Onlinestore::where('user_id', $user->id)->first();


                    $images = $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall,
                            'alttext' => $image->alttext,
                        ];
                    });

                        $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                        $totalReviews = $reviews->count();
                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews



                    return [
                        'type' => 'listings',
                        'id' => $listing->id,
                        'attributes' => [
                            'title' => $listing->title,
                            'price' => $listing->price,
                            'currency' => $listing->currency,
                            'per' => $listing->per,
                            'city' => $listing->city,
                            'id' => $listing->id,

                            'phone' => $listing->phone,


                            'averageRating' => $averageRating, // Include average rating


                            'category' => $listing->category,
                            'url' => $listing->url,
                            'created_at' => $listing->created_at,
                            'picture' => $listing->picture,
                            'images' => $images,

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
                        'data' => $listingsData,
                    ];

                    // Conditionally add 'favorites' key if user is authenticated
                    if (isset($favoriteCategories)) {
                        $responseData['favorites'] = $favoriteCategories;
                    }

                    return response()->json($responseData);


            }






        }


        public function getSearchCity(Request $request, $city)
        {




                    $searchKeyword = $request->query('searchKeyword');
                    $page = $request->query('page', 1);


                    $perPage = 16;


                    $authuser = Auth::user();

                    if ($authuser) {
                        $favorites = Favorite::where('user_id', $authuser->id)->get();

                        // Create an associative array of category names and their respective IDs
                        $categories = [
                            'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                            'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                            'tours' => array_filter($favorites->pluck('tour_id')->toArray()),
                            'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                            'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                            'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                            'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                            'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                            'mechanical-tools' => array_filter($favorites->pluck('mechanicaltool_id')->toArray()),
                            'boats' => array_filter($favorites->pluck('boat_id')->toArray()),
                            'caravans' => array_filter($favorites->pluck('caravan_id')->toArray()),
                            'cars' => array_filter($favorites->pluck('car_id')->toArray()),
                            'motorcycles' => array_filter($favorites->pluck('moto_id')->toArray()),
                            'scooters' => array_filter($favorites->pluck('scooter_id')->toArray()),
                            'airport-taxis' => array_filter($favorites->pluck('taxiaeroport_id')->toArray()),
                            'transportation' => array_filter($favorites->pluck('transportation_id')->toArray()),
                            'bicycles' => array_filter($favorites->pluck('velo_id')->toArray()),
                        ];

                        // Flatten the array to return an array of category names and their corresponding listing IDs
                        $favoriteCategories = [];
                        foreach ($categories as $categoryy => $ids) {
                            foreach ($ids as $id) {
                                $favoriteCategories[] = [
                                    'category' => $categoryy,
                                    'id' => $id,
                                ];
                            }
                        }

                    }




                    $query = Listing::query();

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

                    $query->whereNotIn('category', ['services', 'jobs', 'restaurants']);


                    $query->orderBy('created_at', 'desc');


                    // Pass the current page explicitly to the paginate() method.
                    $listings = $query->paginate($perPage, ['*'], 'page', $page);


                    $listingsData = $listings->map(function ($listing) {

                        $user = User::where('id', $listing->user_id)->first();
                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        $images = $listing->listingsimg->map(function ($image) {
                            return [
                                'picturesmall' => $image->picturesmall,
                                'alttext' => $image->alttext,
                            ];
                        });

                            $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                            $totalReviews = $reviews->count();
                            $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews



                        return [
                            'type' => 'listings',
                            'id' => $listing->id,
                            'attributes' => [
                                'title' => $listing->title,
                                'price' => $listing->price,
                                'currency' => $listing->currency,
                                'per' => $listing->per,
                                'city' => $listing->city,
                                'id' => $listing->id,

                                'phone' => $listing->phone,


                                'averageRating' => $averageRating, // Include average rating


                                'category' => $listing->category,
                                'url' => $listing->url,
                                'created_at' => $listing->created_at,
                                'picture' => $listing->picture,
                                'images' => $images,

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
                            'data' => $listingsData,
                            'pagination' => [
                                'total' => $listings->total(),
                                'perPage' => $listings->perPage(),
                                'currentPage' => $listings->currentPage(),
                                'lastPage' => $listings->lastPage(),
                            ],
                        ];

                        // Conditionally add 'favorites' key if user is authenticated
                        if (isset($favoriteCategories)) {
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


                $responseData = Cache::remember($cacheKey, 60, function () use ($city, $category, $perPage, $page) {







                        $query = match($category) {

                            'surf' => Surf::query(),

                            'cameras' => Camera::query(),

                            'tours' => Tour::query(),
                            'apartments' => Apartment::query(),
                            'riads' => Riad::query(),
                            'villas' => Villa::query(),
                            'activities' => Activity::query(),
                            'electrical-tools' => Electricaltool::query(),
                            'mechanical-tools' => Mechanicaltool::query(),

                            'boats' => Boat::query(),
                            'caravans' => Caravan::query(),
                            'cars' => Car::query(),
                            'motorcycles' => Moto::query(),
                            'scooters' => Scooter::query(),
                            'airport-taxis' => Taxiaeroport::query(),
                            'transportation' => Transportation::query(),
                            'bicycles' => Velo::query(),

                        };




                        // Apply location search if present
                        if ($city !== 'morocco') {

                            $query->where('city', 'like', '%' . $city . '%');
                        }

                        $query->orderBy('created_at', 'desc');


                        $listings = $query->paginate($perPage, ['*'], 'page', $page);



                        $listingsData = $listings->map(function ($listing) use ($category) {

                            $user = User::where('id', $listing->user_id)->first();
                            $userStore = Onlinestore::where('user_id', $user->id)->first();


                            $imageModel = $this->getImageModel($category);


                                // Define a mapping between category names and their foreign key column names
                            $categoryColumnMap = [

                                'surf' => 'surf_id',

                                'cameras' => 'camera_id',

                                'tours' => 'tour_id',
                                'apartments' => 'apartment_id',
                                'riads' => 'riad_id',
                                'villas' => 'villa_id',
                                'activities' => 'activity_id',
                                'electrical-tools' => 'electricaltool_id',
                                'mechanical-tools' => 'mechanicaltool_id',

                                'boats' => 'boat_id',
                                'caravans' => 'caravan_id',
                                'cars' => 'car_id',
                                'motorcycles' => 'moto_id',
                                'scooters' => 'scooter_id',
                                'airport-taxis' => 'taxiaeroport_id',
                                'transportation' => 'transportation_id',
                                'bicycles' => 'velo_id',
                            ];

                            // Use the mapped column name
                            $categoryIdColumn = $categoryColumnMap[$category] ?? null;

                            $images = $imageModel && $categoryIdColumn ? $imageModel::where($categoryIdColumn, $listing->id)->get()->map(function ($image) {
                                return [

                                    'picturesmall' => $image->picturesmall,
                                    'alttext' => $image->alttext,
                                ];
                            }) : [];


                            $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                            $totalReviews = $reviews->count();
                            $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews


                            return [
                                'type' => 'listings',
                                'id' => $listing->id,
                                'attributes' => [
                                    'title' => $listing->title,
                                    'price' => $listing->price,
                                    'currency' => $listing->currency,
                                    'description' => $listing->description,

                                    'per' => $listing->per,
                                    'city' => $listing->city,
                                    'id' => $listing->id,

                                    'phone' => $listing->phone,

                                    'averageRating' => $averageRating, // Include average rating

                                    'category' => $category,
                                    'url' => $listing->url,
                                    'created_at' => $listing->created_at,
                                    'picture' => $listing->picture,
                                    'images' => $images,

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
                            return [
                                'data' => $listingsData,


                                'pagination' => [
                                    'total' => $listings->total(),
                                    'perPage' => $listings->perPage(),
                                    'currentPage' => $listings->currentPage(),
                                    'lastPage' => $listings->lastPage(),
                                ],


                            ];


                });


                $authuser = Auth::user();

                if ($authuser) {
                    $favorites = Favorite::where('user_id', $authuser->id)->get();

                    // Create an associative array of category names and their respective IDs
                    $categories = [
                        'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                        'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                        'tours' => array_filter($favorites->pluck('tour_id')->toArray()),
                        'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                        'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                        'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                        'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                        'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                        'mechanical-tools' => array_filter($favorites->pluck('mechanicaltool_id')->toArray()),
                        'boats' => array_filter($favorites->pluck('boat_id')->toArray()),
                        'caravans' => array_filter($favorites->pluck('caravan_id')->toArray()),
                        'cars' => array_filter($favorites->pluck('car_id')->toArray()),
                        'motorcycles' => array_filter($favorites->pluck('moto_id')->toArray()),
                        'scooters' => array_filter($favorites->pluck('scooter_id')->toArray()),
                        'airport-taxis' => array_filter($favorites->pluck('taxiaeroport_id')->toArray()),
                        'transportation' => array_filter($favorites->pluck('transportation_id')->toArray()),
                        'bicycles' => array_filter($favorites->pluck('velo_id')->toArray()),
                    ];

                    // Flatten the array to return an array of category names and their corresponding listing IDs
                    $favoriteCategories = [];
                    foreach ($categories as $categoryy => $ids) {
                        foreach ($ids as $id) {
                            $favoriteCategories[] = [
                                'category' => $categoryy,
                                'id' => $id,
                            ];
                        }
                    }

                    $responseData['favorites'] = $favoriteCategories;

                }






                    return response()->json($responseData);











        }




        public function getSearchType(Request $request, $city, $category, $type)
        {






            $category = str_replace('-for-rent', '', $category);

            $page = $request->query('page', 1);

            $perPage = 16;

            $authuser = Auth::user();

            if ($authuser) {
                $favorites = Favorite::where('user_id', $authuser->id)->get();

                // Create an associative array of category names and their respective IDs
                $categories = [
                    'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                    'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                    'tours' => array_filter($favorites->pluck('tour_id')->toArray()),
                    'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                    'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                    'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                    'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                    'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                    'mechanical-tools' => array_filter($favorites->pluck('mechanicaltool_id')->toArray()),
                    'boats' => array_filter($favorites->pluck('boat_id')->toArray()),
                    'caravans' => array_filter($favorites->pluck('caravan_id')->toArray()),
                    'cars' => array_filter($favorites->pluck('car_id')->toArray()),
                    'motorcycles' => array_filter($favorites->pluck('moto_id')->toArray()),
                    'scooters' => array_filter($favorites->pluck('scooter_id')->toArray()),
                    'airport-taxis' => array_filter($favorites->pluck('taxiaeroport_id')->toArray()),
                    'transportation' => array_filter($favorites->pluck('transportation_id')->toArray()),
                    'bicycles' => array_filter($favorites->pluck('velo_id')->toArray()),
                ];

                // Flatten the array to return an array of category names and their corresponding listing IDs
                $favoriteCategories = [];
                foreach ($categories as $categoryy => $ids) {
                    foreach ($ids as $id) {
                        $favoriteCategories[] = [
                            'category' => $categoryy,
                            'id' => $id,
                        ];
                    }
                }

            }












            $query = match($category) {
                'surf' => Surf::query(),
                'cameras' => Camera::query(),

                'tours' => Tour::query(),
                'apartments' => Apartment::query(),
                'riads' => Riad::query(),
                'villas' => Villa::query(),
                'activities' => Activity::query(),
                'electrical-tools' => Electricaltool::query(),
                'mechanical-tools' => Mechanicaltool::query(),

                'boats' => Boat::query(),
                'caravans' => Caravan::query(),
                'cars' => Car::query(),
                'motorcycles' => Moto::query(),
                'scooters' => Scooter::query(),
                'airport-taxis' => Taxiaeroport::query(),
                'transportation' => Transportation::query(),
                'bicycles' => Velo::query(),

            };




            // Apply location search if present
            if ($city !== 'morocco') {

                $query->where('city', 'like', '%' . $city . '%');
            }

            $query->orderBy('created_at', 'desc');


            $listings = $query->paginate($perPage, ['*'], 'page', $page);



            $listingsData = $listings->map(function ($listing) use ($category) {

                $user = User::where('id', $listing->user_id)->first();
                $userStore = Onlinestore::where('user_id', $user->id)->first();


                $imageModel = $this->getImageModel($category);


                    // Define a mapping between category names and their foreign key column names
                $categoryColumnMap = [

                    'surf' => 'surf_id',

                    'cameras' => 'camera_id',

                    'tours' => 'tour_id',
                    'apartments' => 'apartment_id',
                    'riads' => 'riad_id',
                    'villas' => 'villa_id',
                    'activities' => 'activity_id',
                    'electrical-tools' => 'electricaltool_id',
                    'mechanical-tools' => 'mechanicaltool_id',

                    'boats' => 'boat_id',
                    'caravans' => 'caravan_id',
                    'cars' => 'car_id',
                    'motorcycles' => 'moto_id',
                    'scooters' => 'scooter_id',
                    'airport-taxis' => 'taxiaeroport_id',
                    'transportation' => 'transportation_id',
                    'bicycles' => 'velo_id',
                ];

                // Use the mapped column name
                $categoryIdColumn = $categoryColumnMap[$category] ?? null;

                $images = $imageModel && $categoryIdColumn ? $imageModel::where($categoryIdColumn, $listing->id)->get()->map(function ($image) {
                    return [

                        'picturesmall' => $image->picturesmall,
                        'alttext' => $image->alttext,
                    ];
                }) : [];


                $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                $totalReviews = $reviews->count();
                $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews


                return [
                    'type' => 'listings',
                    'id' => $listing->id,
                    'attributes' => [
                        'title' => $listing->title,
                        'price' => $listing->price,
                        'currency' => $listing->currency,
                        'description' => $listing->description,
                        'per' => $listing->per,
                        'city' => $listing->city,
                        'id' => $listing->id,

                        'phone' => $listing->phone,

                        'averageRating' => $averageRating, // Include average rating

                        'category' => $category,
                        'url' => $listing->url,
                        'created_at' => $listing->created_at,
                        'picture' => $listing->picture,
                        'images' => $images,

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
                    'data' => $listingsData,

                    'pagination' => [
                        'total' => $listings->total(),
                        'perPage' => $listings->perPage(),
                        'currentPage' => $listings->currentPage(),
                        'lastPage' => $listings->lastPage(),
                    ],


                ];

                // Conditionally add 'favorites' key if user is authenticated
                if (isset($favoriteCategories)) {
                    $responseData['favorites'] = $favoriteCategories;
                }

                return response()->json($responseData);







        }





}

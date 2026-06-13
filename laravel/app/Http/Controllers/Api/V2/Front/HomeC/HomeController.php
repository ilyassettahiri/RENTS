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
use App\Models\Apartmentsimg  ;

use App\Models\Surf  ;
use App\Models\Surfsimg;


use App\Models\Activity  ;
use App\Models\Activitiesimg;

use App\Models\Favorite;
use App\Models\User;
use App\Models\Velosimg;
use App\Models\Velo;
use App\Models\Moto;
use App\Models\Motosimg;
use App\Models\Villasimg;
use App\Models\Villa;

use App\Models\Carsimg;
use App\Models\Car;
use App\Models\Article;




class HomeController extends JsonApiController
{


    public function index(JsonApiRoute $route, Store $store)
    {



            $responseData = Cache::remember('home_page_data', 60, function () {


                    $velos = Moto::orderBy('created_at', 'desc')->take(16)->get();













                    $velosData = $velos->map(function ($velo) {

                        $user = User::where('id', $velo->user_id)->first();
                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                        $reviews = $velo->review()->orderBy('created_at')->get();
                        $totalReviews = $reviews->count();
                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 0;

                        return [
                            'type' => 'velos',
                            'id' => $velo->id,
                            'attributes' => [
                                'title' => $velo->title,
                                'price' => $velo->price,
                                'currency' => $velo->currency,
                                'per' => $velo->typea,
                                'city' => $velo->city,
                                'id' => $velo->id,
                                'phone' => $velo->phone,


                                'images' => $velo->servicesimg->map(function ($image) {
                                    return [

                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                }),





                                'category' => 'motorcycles',
                                'url' => $velo->url,
                                'created_at' => $velo->created_at,
                                'picture' => $velo->picture,


                                'seller' => [
                                    'name' => $userStore ? $userStore->name : $user->name,
                                    'id' => $user->id,

                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                    'created_at' => $user->created_at->toIso8601String(),

                                ],

                                'averageRating' => $averageRating, // Include average rating



                            ],
                        ];
                    });



                   return [
                        'data' => $velosData,
                    ];




            });




                    $authuser = Auth::user();

                    if ($authuser) {
                        $favorites = Favorite::where('user_id', $authuser->id)->get();



                        // Create an associative array of category names and their respective IDs
                        $categories = [
                            'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                            'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                            'tours' => array_filter($favorites->pluck('photographie_id')->toArray()),
                            'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                            'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                            'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                            'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                            'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                            'mechanical-tools' => array_filter($favorites->pluck('mechanicaltool_id')->toArray()),
                            'services' => array_filter($favorites->pluck('service_id')->toArray()),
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

}

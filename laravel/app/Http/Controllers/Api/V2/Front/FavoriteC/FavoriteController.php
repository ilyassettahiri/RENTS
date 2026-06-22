<?php

namespace App\Http\Controllers\Api\V2\Front\FavoriteC;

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

use App\Models\Reservation;


use App\Models\Onlinestore;
use App\Models\Favoritestore;



use App\Models\Review;

use App\Models\Reviewreply;

use App\Models\Favorite;

use App\Models\Listing;

use App\Models\Listingsimg;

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






class FavoriteController extends JsonApiController
{


    public function getFavorites(JsonApiRoute $route, Store $store )
    {
        $authuser = Auth::user();


        if ($authuser) {
            $favorites = Favorite::where('user_id', $authuser->id)->get();

            // Create an array of objects containing category and id
            $favoriteCategoriesAndIds = $favorites->map(function ($favorite) {
                return [
                    'category' => $favorite->category, // Assuming you have a 'category' field in your Favorite model
                    'id' => $favorite->id,             // The ID of the listing or favorite item
                ];
            })->toArray();


        }

        $favoritelistingsData = $favorites->map(function ($favorite) {

            $user = User::where('id', $favorite->user_id)->first();


                    // Define a helper function to get the images based on the category
                    $getImages = function ($favorite) {


                        switch ($favorite->category) {




                            case 'surf':
                                return Surfsimg::where('surf_id', $favorite->surf_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });


                            case 'cameras':
                                return Camerasimg::where('camera_id', $favorite->camera_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });






                            case 'tours':
                                return Toursimg::where('tour_id', $favorite->tour_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });



                            case 'apartments':
                                return Apartmentsimg::where('apartment_id', $favorite->apartment_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });



                            case 'riads':
                                return Riadsimg::where('riad_id', $favorite->riad_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });

                            case 'villas':
                                return Villasimg::where('villa_id', $favorite->villa_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'activities':
                                return Activitiesimg::where('activity_id', $favorite->activity_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });




                            case 'electrical-tools':
                                return Electricaltoolsimg::where('electricaltool_id', $favorite->electricaltool_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });

                            case 'mechanical-tools':
                                return Mechanicaltoolsimg::where('mechanicaltool_id', $favorite->mechanicaltool_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });


                            case 'services':
                                return Servicesimg::where('service_id', $favorite->service_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });


                            case 'excursions':
                                return Excursionsimg::where('excursion_id', $favorite->excursion_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });





                            case 'boats':
                                return Boatsimg::where('boat_id', $favorite->boat_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });

                            case 'caravans':
                                return Caravansimg::where('caravan_id', $favorite->caravan_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'cars':
                                return Carsimg::where('car_id', $favorite->car_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });

                            case 'motorcycles':
                                return Motosimg::where('moto_id', $favorite->moto_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'scooters':
                                return Scootersimg::where('scooter_id', $favorite->scooter_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'airport-taxis':
                                return Taxiaeroportsimg::where('taxiaeroport_id', $favorite->taxiaeroport_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'transportation':
                                return Transportationsimg::where('transportation_id', $favorite->transportation_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            case 'bicycles':
                                return Velosimg::where('velo_id', $favorite->velo_id)->get()->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                });
                            default:
                                return collect(); // Return an empty collection if no match
                        }
                    };



            return [
                'type' => 'favorites',
                'id' => $favorite->id,
                'attributes' => [
                    'title' => $favorite->title,
                    'price' => $favorite->price,
                    'city' => $favorite->city,
                    'id' => $favorite->id,

                    'images' => $getImages($favorite),

                    'category' => $favorite->category,
                    'url' => $favorite->url,
                    'created_at' => $favorite->listing_old,
                    'picture' => $favorite->picture,

                    'seller' => [
                        'name' => $user->name,
                        'profile_image' => $user->profile_image,
                        'created_at' => $user->created_at->toIso8601String(),

                    ],

                ],
            ];
        });


               // Ensure JSON:API compliance
            return response()->json([
                'data' => $favoritelistingsData,
                'favorites' => $favoriteCategoriesAndIds,

            ]);


    }




    public function createFavorite($category, $url, $id )
    {


            $authuser = Auth::user();




            $existingFavorite = Favorite::where('user_id', $authuser->id)
                ->where('url', $url)
                ->first();



            if ($existingFavorite) {



                $existingFavorite->delete();

                return response()->json(['favorite' => false]);






            } else {







            switch ($category) {










                    case 'surf':






                        $listingcategory = Surf::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'surf_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;










                    case 'cameras':





                        $listingcategory = Camera::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'camera_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;






                    case 'tours':





                        $listingcategory = Tour::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'tour_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;





                    case 'apartments':





                        $listingcategory = Apartment::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'apartment_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;






                    case 'riads':






                        $listingcategory = Riad::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'riad_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;




                    case 'villas':





                        $listingcategory = Villa::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'villa_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;






                    case 'activities':






                        $listingcategory = Activity::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'activity_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;








                    case 'electrical-tools':






                        $listingcategory = Electricaltool::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'electricaltool_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;






                    case 'mechanical-tools':





                        $listingcategory = Mechanicaltool::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'mechanicaltool_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;





                    case 'services':






                        $listingcategory = Service::find($id);



                        $favorite = Favorite::create([
                            'user_id' => $authuser->id,
                            'seller_id' => $listingcategory->user_id,
                            'price' => $listingcategory->price,
                            'title' => $listingcategory->title,

                            'city' => $listingcategory->city,
                            'listing_old' => $listingcategory->created_at,


                            'url' => $url,
                            'service_id' => $id,
                            'picture' => $listingcategory->picture,
                            'category' => $category,
                            'status' => 'active',

                        ]);







                        break;







                    case 'excursions':






                        $listingcategory = Excursion::find($id);



                        $favorite = Favorite::create([
                            'user_id' => $authuser->id,
                            'seller_id' => $listingcategory->user_id,
                            'price' => $listingcategory->price,
                            'title' => $listingcategory->title,

                            'city' => $listingcategory->city,
                            'listing_old' => $listingcategory->created_at,


                            'url' => $url,
                            'excursion_id' => $id,
                            'picture' => $listingcategory->picture,
                            'category' => $category,
                            'status' => 'active',

                        ]);







                        break;






                    case 'boats':




                        $listingcategory = Boat::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'boat_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;







                    case 'caravans':





                        $listingcategory = Caravan::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'caravan_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;





                    case 'cars':





                        $listingcategory = Car::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'car_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;







                    case 'motorcycles':





                        $listingcategory = Moto::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'moto_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;





                    case 'scooters':





                        $listingcategory = Scooter::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'scooter_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;






                    case 'airport-taxis':






                        $listingcategory = Taxiaeroport::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'taxiaeroport_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);







                        break;





                    case 'transportation':





                        $listingcategory = Transportation::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'transportation_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;







                    case 'bicycles':





                        $listingcategory = Velo::find($id);



                    $favorite = Favorite::create([
                        'user_id' => $authuser->id,
                        'seller_id' => $listingcategory->user_id,
                        'price' => $listingcategory->price,
                        'title' => $listingcategory->title,

                        'city' => $listingcategory->city,
                        'listing_old' => $listingcategory->created_at,


                        'url' => $url,
                        'velo_id' => $id,
                        'picture' => $listingcategory->picture,
                        'category' => $category,
                        'status' => 'active',

                    ]);








                        break;






                    default:
                        // Default code
                        break;
                    }





                return response()->json(['favorite' => true]);


            }

    }



    public function getFavoritestore(JsonApiRoute $route, Store $store )
    {
        $authuser = Auth::user();

        $favorites = Favoritestore::where('user_id', $authuser->id)->get();

        $favoriteIds = array_filter($favorites->pluck('id')->toArray());



        $favoritelistingsData = $favorites->map(function ($favorite) {

            $user = User::where('id', $favorite->user_id)->first();




            return [
                'type' => 'favorites',
                'id' => $favorite->id,
                'attributes' => [

                    'name' => $favorite->name,



                    'city' => $favorite->city,
                    'id' => $favorite->id,

                    'profile' => $favorite->profile_picture,


                    'url' => $favorite->url,
                    'created_at' => $favorite->listing_old,
                    'picture' => $favorite->picture,



                ],
            ];
        });


               // Ensure JSON:API compliance
            return response()->json([
                'data' => $favoritelistingsData,
                'favorites' => $favoriteIds,

            ]);


    }


    public function createFavoriteStore( $url, $id )
    {


        $authuser = Auth::user();




        $existingFavorite = Favoritestore::where('user_id', $authuser->id)
            ->where('url', $url)
            ->first();



        if ($existingFavorite) {



            $existingFavorite->delete();

            return response()->json(['favorite' => false]);






        } else {



            $listingcategory = Onlinestore::find($id);



            $favorite = Favoritestore::create([
                'user_id' => $authuser->id,
                'seller_id' => $listingcategory->user_id,



                'name' => $listingcategory->name,
                'profile_picture' => $listingcategory->profile_picture,


                'city' => $listingcategory->city,
                'listing_old' => $listingcategory->created_at,


                'url' => $url,
                'onlinestore_id' => $id,
                'picture' => $listingcategory->picture,

                'status' => 'active',

            ]);

            return response()->json(['favorite' => true]);


        }


    }


}

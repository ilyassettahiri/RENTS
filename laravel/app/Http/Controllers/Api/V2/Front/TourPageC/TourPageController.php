<?php

namespace App\Http\Controllers\Api\V2\Front\TourPageC;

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


use App\Models\Onlinestore;

use App\Models\Listing;

use App\Models\User;


use App\Models\Favorite;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;








use App\Models\Service;


use App\Models\Billiard;
use App\Models\Boxing;
use App\Models\Diving  ;
use App\Models\Football  ;
use App\Models\Golf  ;
use App\Models\Hunting  ;
use App\Models\Musculation  ;
use App\Models\Surf  ;
use App\Models\Tennis  ;



use App\Models\Audio  ;
use App\Models\Camera  ;
use App\Models\Charger  ;
use App\Models\Drone  ;
use App\Models\Gaming  ;
use App\Models\Laptop  ;
use App\Models\Lighting  ;
use App\Models\Printer  ;
use App\Models\Router  ;
use App\Models\Tablette  ;


use App\Models\Eclairage  ;
use App\Models\Mobilier  ;
use App\Models\Photographie  ;
use App\Models\Sonorisation  ;
use App\Models\Tente  ;


use App\Models\Clothes  ;
use App\Models\Jewelry  ;


use App\Models\Apartment  ;
use App\Models\Bureaux  ;
use App\Models\Magasin  ;
use App\Models\Maison  ;
use App\Models\Riad  ;
use App\Models\Terrain  ;
use App\Models\Villa  ;


use App\Models\Activity  ;
use App\Models\Livre  ;
use App\Models\Musical  ;


use App\Models\Furniture  ;
use App\Models\Houseappliance  ;


use App\Models\Electricaltool  ;
use App\Models\Ladder  ;
use App\Models\Mechanicaltool  ;
use App\Models\Powertool  ;
use App\Models\Pressurewasher  ;






use App\Models\Boat  ;
use App\Models\Camion  ;
use App\Models\Caravan  ;
use App\Models\Car  ;
use App\Models\Engin  ;
use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;




use App\Models\Billiardsimg;
use App\Models\Boxingsimg;
use App\Models\Divingsimg;
use App\Models\Footballsimg;
use App\Models\Golfsimg;
use App\Models\Huntingsimg;
use App\Models\Musculationsimg;
use App\Models\Surfsimg;
use App\Models\Tennisimg;

use App\Models\Audiosimg;
use App\Models\Camerasimg;
use App\Models\Chargersimg;
use App\Models\Dronesimg;
use App\Models\Gamingsimg;
use App\Models\Laptopsimg;
use App\Models\Lightingsimg;
use App\Models\Printersimg;
use App\Models\Routersimg;
use App\Models\Tablettesimg;

use App\Models\Eclairagesimg;
use App\Models\Mobiliersimg;
use App\Models\Photographiesimg;
use App\Models\Sonorisationsimg;
use App\Models\Tentesimg;

use App\Models\Clothesimg;
use App\Models\Jewelrysimg;

use App\Models\Apartmentsimg;
use App\Models\Bureauxsimg;
use App\Models\Magasinsimg;
use App\Models\Maisonsimg;
use App\Models\Riadsimg;
use App\Models\Terrainsimg;
use App\Models\Villasimg;

use App\Models\Activitiesimg;
use App\Models\Livresimg;
use App\Models\Musicalsimg;

use App\Models\Furnituresimg;
use App\Models\Houseappliancesimg;

use App\Models\Electricaltoolsimg;
use App\Models\Laddersimg;
use App\Models\Mechanicaltoolsimg;
use App\Models\Powertoolsimg;
use App\Models\Pressurewashersimg;

use App\Models\Servicesimg;

use App\Models\Boatsimg;
use App\Models\Camionsimg;
use App\Models\Caravansimg;
use App\Models\Carsimg;
use App\Models\Enginsimg;
use App\Models\Motosimg;
use App\Models\Scootersimg;
use App\Models\Taxiaeroportsimg;
use App\Models\Transportationsimg;
use App\Models\Velosimg;







class TourPageController extends JsonApiController
{


    public function getTour(Request $request, $url)
    {

        $authuser = Auth::user();


        if ($authuser) {


            $favorites = Favorite::where('user_id', $authuser->id)->get();







            $surf_ids = array_filter($favorites->pluck('surf_id')->toArray());
            $camera_ids = array_filter($favorites->pluck('camera_id')->toArray());
            $apartment_ids = array_filter($favorites->pluck('apartment_id')->toArray());
           $riad_ids = array_filter($favorites->pluck('riad_id')->toArray());
            $villa_ids = array_filter($favorites->pluck('villa_id')->toArray());
            $activity_ids = array_filter($favorites->pluck('activity_id')->toArray());
            $electricaltool_ids = array_filter($favorites->pluck('electricaltool_id')->toArray());
            $mechanicaltool_ids = array_filter($favorites->pluck('mechanicaltool_id')->toArray());
            $service_ids = array_filter($favorites->pluck('service_id')->toArray());
            $boat_ids = array_filter($favorites->pluck('boat_id')->toArray());
            $caravan_ids = array_filter($favorites->pluck('caravan_id')->toArray());
            $car_ids = array_filter($favorites->pluck('car_id')->toArray());
            $moto_ids = array_filter($favorites->pluck('moto_id')->toArray());
            $scooter_ids = array_filter($favorites->pluck('scooter_id')->toArray());
            $taxiaeroport_ids = array_filter($favorites->pluck('taxiaeroport_id')->toArray());
            $transportation_ids = array_filter($favorites->pluck('transportation_id')->toArray());
            $velo_ids = array_filter($favorites->pluck('velo_id')->toArray());




            $favoriteIds = array_merge(
                $surf_ids,
                $camera_ids,
                $apartment_ids,
                $riad_ids,
                $villa_ids,
                $activity_ids,
                $electricaltool_ids,
                $mechanicaltool_ids,
                $service_ids,
                $boat_ids,
                $caravan_ids,
                $car_ids,
                $moto_ids,
                $scooter_ids,
                $taxiaeroport_ids,
                $transportation_ids,
                $velo_ids
            );


        }




        $service = Photographie::where('url', $url)->first();

        $reservations = $service->reservation()->orderBy('reservationstart')->get();
        $reviewslistings = $service->review()->orderBy('created_at')->get();
        $user = User::where('id', $service->user_id)->first();


        $userStore = Onlinestore::where('user_id', $user->id)->first();

            // Calculate total reviews and average rating
            $totalReviews = $reviewslistings->count();
            $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;





            $listingsData = [


                'type' => $service,
                'id' => $service->id,
                'attributes' => [
                    'title' => $service->title,
                    'description' => $service->description,

                    'address' => $service->address,
                    'city' => $service->city,
                    'per' => $service->typea,
                    'currency' => $service->currency,

                    'phone' => $service->phone,
                    'price' => $service->price,

                    'startdate' => $service->startdate,

                    'enddate' => $service->enddate,

                    'picture' => $service->picture,

                       // QA fields
                                    'questiona'   => $service->questiona,
                                    'answera'     => $service->answera,
                                    'questionb'   => $service->questionb,
                                    'answerb'     => $service->answerb,
                                    'questionc'   => $service->questionc,
                                    'answerc'     => $service->answerc,

                                    // Policy fields
                                    'policiea'    => $service->policiea,
                                    'policieb'    => $service->policieb,
                                    'policiec'    => $service->policiec,
                                    'policied'    => $service->policied,

                    // Itinerary fields
                    'detaila'       => $service->detaila,
                    'answerdetaila' => $service->answerdetaila,

                    'detailb'       => $service->detailb,
                    'answerdetailb' => $service->answerdetailb,

                    'detailc'       => $service->detailc,
                    'answerdetailc' => $service->answerdetailc,

                    'detaild'       => $service->lenses,
                    'answerdetaild' => $service->bag,

                    'detaile'       => $service->backdrop,
                    'answerdetaile' => $service->softbox,

                    'detailf'       => $service->memory_card,
                    'answerdetailf' => $service->burst_shooting,

                    'detailg'       => $service->wifi_connectivity,
                    'answerdetailg' => $service->flashes,




                    'id' => $service->id,

                    'category' => "tours",

                    'jobtype' => $service->brand_name,



                    'country' => $service->country,
                    'zip' => $service->zip,
                    'url' => $url,


                    'created_at' => $service->created_at,




                    'specifications' => [

                                        'type' => $service->brand_name,
                                        'duration' => $service->size,
                                        'departure_and_return' => $service->battery,
                                        'cancellation' => $service->lcd,
                                        'includes' => $service->camera,
                                        'language' => $service->sensor,
                                        'what_to_bring' => $service->angle,

                                        'more_details' => $service->more_details,

                    ],


                    'reservations' => $reservations->map(function ($reservation) {
                        return [
                            'start' => $reservation->reservationstart,
                            'end' => $reservation->reservationsend,
                        ];
                    }),

                    'reviewslistings' => $reviewslistings->map(function ($review) {
                        return [
                            'id' => $review->id, // Ensure id is included

                            'name' => $review->name,
                            'rating' => $review->rating,
                            'message' => $review->description,
                            'helpful' => $review->like,

                            'created_at' => $review->created_at->toIso8601String(),


                            'replies' => $review->reviewreply->map(function ($reply) {
                            return [
                                'id' => $reply->id,
                                'name' => $reply->name,
                                'picture' => $reply->picture,
                                'message' => $reply->message,
                                'created_at' => $reply->created_at->toIso8601String(),
                            ];
                        }),




                        ];
                    }),




                    'images' => Photographiesimg::where('photographie_id', $service->id)->get()->map(function ($image) {


                        return [
                            'picture' => $image->picture,
                            'alttext' => $image->alttext,
                        ];
                    }),



                    'seller' => [
                        'name' => $userStore ? $userStore->name : $user->name,
                        'id' => $user->id,

                        'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                        'created_at' => $user->created_at->toIso8601String(),
                        'url' => $userStore ? $userStore->url : null,  // Add the store URL here

                    ],


                    'total_reviews' => $totalReviews,
                    'average_rating' => round($averageRating, 1), // Rounded to one decimal place





                    'recentlistings' => Photographie::orderBy('created_at', 'desc')->take(20)->get()->map(function ($recentlisting) {

                        $user = User::where('id', $recentlisting->user_id)->first();

                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                        return [

                            'attributes' => [

                            'title' => $recentlisting->title,
                            'price' => $recentlisting->price,
                            'city' => $recentlisting->city,

                            'per' => $recentlisting->typea,
                            'currency' => $recentlisting->currency,


                            'id' => $recentlisting->id,
                            'category' => 'tours',
                            'url' => $recentlisting->url,
                            'created_at' => $recentlisting->created_at->toIso8601String(),
                            'picture' => $recentlisting->picture,
                            'phone' => $recentlisting->phone,


                            'jobtype' => $recentlisting->brand_name,
                            'images' => $recentlisting->servicesimg->map(function ($image) {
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
                    }),







                ],

            ];



                        // Build the response data
                        $responseData = [
                            'data' => $listingsData,
                        ];

                        // Conditionally add 'favorites' if the user is authenticated
                        if (isset($favoriteIds)) {
                            $responseData['favorites'] = $favoriteIds;
                        }

                        // Return the JSON response
                        return response()->json($responseData);





    }


    public function getTourpic(Request $request, $url)
    {

        $listingCategory = Photographie::where('url', $url)->first();

        $images = $listingCategory->servicesimg->map(function ($image) {


            return $image->picturesxlarge;
        });


        if ($listingCategory) {
            return response()->json([


                'images' => $images,
            ]);
        } else {
            return response()->json(['message' => 'Invalid category or no listing found'], 404);
        }


    }
}

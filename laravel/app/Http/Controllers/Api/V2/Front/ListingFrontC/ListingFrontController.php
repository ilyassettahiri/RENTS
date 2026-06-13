<?php

namespace App\Http\Controllers\Api\V2\Front\ListingFrontC;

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


use App\Models\Review;

use App\Models\Reviewreply;

use App\Models\Favorite;

use App\Models\Listing;
use App\Models\User;

use App\Models\Reservation;

use App\Models\Onlinestore;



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



use App\Models\Service  ;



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

use App\Models\Generaleinfo;






class ListingFrontController extends JsonApiController
{



    private function getIdOnly($listing)

    {
        $result = ['id' => null]; // Initialize the result with default value

        switch ($listing->category) {


            case 'surf':
                $surf = Surf::where('url', $listing->url)->first();
                if ($surf) {
                    $listing->surf_id = $surf->id;
                    $result['id'] = $surf->id;
                }
                break;



            case 'cameras':
                $camera = Camera::where('url', $listing->url)->first();
                if ($camera) {
                    $listing->camera_id = $camera->id;
                    $result['id'] = $camera->id;
                }
                break;



            case 'apartments':
                $apartment = Apartment::where('url', $listing->url)->first();
                if ($apartment) {
                    $listing->apartment_id = $apartment->id;
                    $result['id'] = $apartment->id;
                }
                break;



            case 'riads':
                $riad = Riad::where('url', $listing->url)->first();
                if ($riad) {
                    $listing->riad_id = $riad->id;
                    $result['id'] = $riad->id;
                }
                break;



            case 'villas':
                $villa = Villa::where('url', $listing->url)->first();
                if ($villa) {
                    $listing->villa_id = $villa->id;
                    $result['id'] = $villa->id;
                }
                break;

            case 'activities':
                $activity = Activity::where('url', $listing->url)->first();
                if ($activity) {
                    $listing->activity_id = $activity->id;
                    $result['id'] = $activity->id;
                }
                break;



            case 'electrical-tools':
                $electricaltool = Electricaltool::where('url', $listing->url)->first();
                if ($electricaltool) {
                    $listing->electricaltool_id = $electricaltool->id;
                    $result['id'] = $electricaltool->id;
                }
                break;



            case 'mechanical-tools':
                $mechanicaltool = Mechanicaltool::where('url', $listing->url)->first();
                if ($mechanicaltool) {
                    $listing->mechanicaltool_id = $mechanicaltool->id;
                    $result['id'] = $mechanicaltool->id;
                }
                break;




            case 'boats':
                $boat = Boat::where('url', $listing->url)->first();
                if ($boat) {
                    $listing->boat_id = $boat->id;
                    $result['id'] = $boat->id;
                }
                break;



            case 'caravans':
                $caravan = Caravan::where('url', $listing->url)->first();
                if ($caravan) {
                    $listing->caravan_id = $caravan->id;
                    $result['id'] = $caravan->id;
                }
                break;

            case 'cars':
                $car = Car::where('url', $listing->url)->first();
                if ($car) {
                    $listing->car_id = $car->id;
                    $result['id'] = $car->id;
                }
                break;



            case 'motorcycles':
                $moto = Moto::where('url', $listing->url)->first();
                if ($moto) {
                    $listing->moto_id = $moto->id;
                    $result['id'] = $moto->id;
                }
                break;

            case 'scooters':
                $scooter = Scooter::where('url', $listing->url)->first();
                if ($scooter) {
                    $listing->scooter_id = $scooter->id;
                    $result['id'] = $scooter->id;
                }
                break;

            case 'airport-taxis':
                $taxiaeroport = Taxiaeroport::where('url', $listing->url)->first();
                if ($taxiaeroport) {
                    $listing->taxiaeroport_id = $taxiaeroport->id;
                    $result['id'] = $taxiaeroport->id;
                }
                break;

            case 'transportation':
                $transportation = Transportation::where('url', $listing->url)->first();
                if ($transportation) {
                    $listing->transportation_id = $transportation->id;
                    $result['id'] = $transportation->id;
                }
                break;

            case 'bicycles':
                $velo = Velo::where('url', $listing->url)->first();
                if ($velo) {
                    $listing->velo_id = $velo->id;
                    $result['id'] = $velo->id;
                }
                break;

            default:
                $result['id'] = null; // Return null if no match
        }

        return $result; // Return the result containing id only
    }


    public function getListing(Request $request, $category, $url)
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













        switch ($category) {







            case 'surf':


                        $listingcategory = Surf::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,

                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,


                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'surf_category' => $listingcategory->surf_category,
                                        'board_types' => $listingcategory->board_types,
                                        'board_size' => $listingcategory->board_size,
                                        'wetsuits' => $listingcategory->wetsuits,
                                        'surf_other' => $listingcategory->surf_other,
                                        'more_details' => $listingcategory->more_details,

                                    ],



                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Surfsimg::where('surf_id', $listingcategory->id)->get()->map(function ($image) {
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










                                    'recentlistings' => Surf::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,

                                                'averageRating' => $averageRating,

                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'surf',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),

                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Surf::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Surf::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Surf::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Surf::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Surf::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Surf::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Surf::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Surf::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Surf::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Surf::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'surf',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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






                break;








            case 'cameras':



                        $listingcategory = Camera::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'model' => $listingcategory->photo_size,
                                        'sensor_size' => $listingcategory->sensor_size,
                                        'image_stabilization' => $listingcategory->image_stabilization,
                                        'shutter_speed' => $listingcategory->shutter_speed,
                                        'exposure_control' => $listingcategory->exposure_control,
                                        'image_resolution' => $listingcategory->image_resolution,
                                        'condition' => $listingcategory->condition,
                                        'connectivity' => $listingcategory->connectivity,
                                        'memory' => $listingcategory->memory,
                                        'lens' => $listingcategory->lens,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Camerasimg::where('camera_id', $listingcategory->id)->get()->map(function ($image) {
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









                                    'recentlistings' => Camera::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'cameras',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),

                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Camera::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Camera::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Camera::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Camera::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Camera::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Camera::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Camera::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Camera::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Camera::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Camera::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cameras',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;








            case 'apartments':



                        $listingcategory = Apartment::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,

                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,


                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'surface' => $listingcategory->surface,

                                        'rooms' => $listingcategory->rooms,
                                        'living_rooms' => $listingcategory->living_rooms,
                                        'bathrooms' => $listingcategory->bathrooms,
                                        'bedrooms' => $listingcategory->bedrooms,
                                        'security_system' => $listingcategory->security_system,
                                        'equipped_kitchen' => $listingcategory->equipped_kitchen,
                                        'service' => $listingcategory->service,
                                        'facilities' => $listingcategory->facilities,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Apartmentsimg::where('apartment_id', $listingcategory->id)->get()->map(function ($image) {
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








                                    'recentlistings' => Apartment::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,

                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'apartments',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Apartment::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Apartment::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Apartment::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Apartment::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Apartment::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Apartment::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Apartment::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {
                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Apartment::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {
                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Apartment::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Apartment::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'apartments',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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



                break;






            case 'riads':




                        $listingcategory = Riad::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();



                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,



                                    'specifications' => [
                                        'entire_home' => $listingcategory->entire_home,
                                        'doorkeeper' => $listingcategory->doorkeeper,
                                        'security_system' => $listingcategory->security_system,
                                        'equipped_kitchen' => $listingcategory->equipped_kitchen,
                                        'wifi' => $listingcategory->wifi,
                                        'tv' => $listingcategory->tv,
                                        'heating' => $listingcategory->heating,
                                        'furniture' => $listingcategory->furniture,
                                        'balcony' => $listingcategory->balcony,
                                        'air_conditioner' => $listingcategory->air_conditioner,
                                        'washing_machine' => $listingcategory->washing_machine,
                                        'pool' => $listingcategory->pool,
                                        'rooms' => $listingcategory->rooms,
                                        'living_rooms' => $listingcategory->living_rooms,
                                        'surface' => $listingcategory->surface,
                                        'floors' => $listingcategory->floors,
                                        'bedrooms' => $listingcategory->bedrooms,
                                        'bathrooms' => $listingcategory->bathrooms,
                                        'garden' => $listingcategory->garden,
                                        'terrace' => $listingcategory->terrace,
                                        'housekeeping' => $listingcategory->housekeeping,
                                        'dishwasher' => $listingcategory->dishwasher,
                                        'barbecue' => $listingcategory->barbecue,
                                        'refrigerator' => $listingcategory->refrigerator,
                                        'microwave' => $listingcategory->microwave,
                                        'outdoor_furniture' => $listingcategory->outdoor_furniture,
                                        'private_entrance' => $listingcategory->private_entrance,
                                        'hammam' => $listingcategory->hammam,
                                        'jacuzzi' => $listingcategory->jacuzzi,
                                        'gym' => $listingcategory->gym,
                                        'architecture' => $listingcategory->architecture,
                                        'view' => $listingcategory->view,
                                        'restaurant' => $listingcategory->restaurant,
                                        'spa' => $listingcategory->spa,
                                        'airport' => $listingcategory->airport,
                                        'smoking_rooms' => $listingcategory->smoking_rooms,
                                        'more_details' => $listingcategory->more_details,

                                    ],





                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Riadsimg::where('riad_id', $listingcategory->id)->get()->map(function ($image) {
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









                                    'recentlistings' => Riad::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [


                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                            'seller' => [
                                                'name' => $userStore ? $userStore->name : $user->name,
                                                'id' => $user->id,

                                                'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                'created_at' => $user->created_at->toIso8601String(),

                                            ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'riads',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Riad::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Riad::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Riad::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Riad::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Riad::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Riad::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Riad::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Riad::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Riad::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Riad::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'riads',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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



                break;







            case 'villas':



                        $listingcategory = Villa::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,

                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,


                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'surface' => $listingcategory->surface,
                                        'rooms' => $listingcategory->rooms,
                                        'living_rooms' => $listingcategory->living_rooms,
                                        'bedrooms' => $listingcategory->bedrooms,
                                        'bathrooms' => $listingcategory->bathrooms,
                                        'view' => $listingcategory->view,
                                        'security_system' => $listingcategory->security_system,
                                        'facilities' => $listingcategory->facilities,
                                        'amenities' => $listingcategory->amenities,
                                        'services' => $listingcategory->services,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Villasimg::where('villa_id', $listingcategory->id)->get()->map(function ($image) {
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








                                    'recentlistings' => Villa::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'villas',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Villa::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Villa::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Villa::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Villa::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Villa::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Villa::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Villa::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Villa::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Villa::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Villa::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'villas',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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



                break;








            case 'electrical-tools':




                        $listingcategory = Electricaltool::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'tool_type' => $listingcategory->tool_type,
                                        'condition' => $listingcategory->condition,
                                        'voltage' => $listingcategory->voltage,
                                        'amperage' => $listingcategory->amperage,
                                        'cord_length' => $listingcategory->cord_length,
                                        'battery_life' => $listingcategory->battery_life,
                                        'display' => $listingcategory->display,
                                        'frequency' => $listingcategory->frequency,
                                        'temperature' => $listingcategory->temperature,
                                        'voltage_sensing_ranges' => $listingcategory->voltage_sensing_ranges,
                                        'detector' => $listingcategory->detector,
                                        'operating_altitude' => $listingcategory->operating_altitude,
                                        'compatible' => $listingcategory->compatible,
                                        'bending_angle' => $listingcategory->bending_angle,
                                        'accessories' => $listingcategory->accessories,
                                        'style' => $listingcategory->style,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Electricaltoolsimg::where('Electricaltool_id', $listingcategory->id)->get()->map(function ($image) {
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









                                    'recentlistings' => Electricaltool::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'electrical-tools',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Electricaltool::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Electricaltool::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Electricaltool::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Electricaltool::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Electricaltool::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Electricaltool::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Electricaltool::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Electricaltool::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Electricaltool::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Electricaltool::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'electrical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;









            case 'mechanical-tools':



                        $listingcategory = Mechanicaltool::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'tool_type' => $listingcategory->tool_type,
                                        'condition' => $listingcategory->condition,
                                        'power_source' => $listingcategory->power_source,
                                        'voltage' => $listingcategory->voltage,
                                        'battery_life' => $listingcategory->battery_life,
                                        'blade_diameter' => $listingcategory->blade_diameter,
                                        'material' => $listingcategory->material,
                                        'style' => $listingcategory->style,
                                        'cutting_width' => $listingcategory->cutting_width,
                                        'carburetor_type' => $listingcategory->carburetor_type,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Mechanicaltoolsimg::where('mechanicaltool_id', $listingcategory->id)->get()->map(function ($image) {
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








                                    'recentlistings' => Mechanicaltool::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'mechanical-tools',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,


                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Mechanicaltool::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Mechanicaltool::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Mechanicaltool::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Mechanicaltool::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Mechanicaltool::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Mechanicaltool::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Mechanicaltool::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Mechanicaltool::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Mechanicaltool::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Mechanicaltool::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'mechanical-tools',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;







            case 'boats':


                        $listingcategory = Boat::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,


                                    'specifications' => [
                                        'boat_type' => $listingcategory->boat_type,
                                        'capacity' => $listingcategory->capacity,
                                        'cabins' => $listingcategory->cabins,
                                        'berths_in_cabin' => $listingcategory->berths_in_cabin,
                                        'cruising_time' => $listingcategory->cruising_time,
                                        'length' => $listingcategory->length,
                                        'security' => $listingcategory->security,
                                        'navigation' => $listingcategory->navigation,
                                        'kitchen_equipment' => $listingcategory->kitchen_equipment,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Boatsimg::where('boat_id', $listingcategory->id)->get()->map(function ($image) {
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







                                    'recentlistings' => Boat::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,

                                                'averageRating' => $averageRating,

                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'boats',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Boat::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Boat::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Boat::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Boat::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Boat::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Boat::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Boat::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Boat::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Boat::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Boat::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'boats',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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



                break;






            case 'caravans':


                        $listingcategory = Caravan::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'model' => $listingcategory->model,
                                        'sleeping_spaces' => $listingcategory->bedlinen,
                                        'pets' => $listingcategory->minimum_age,
                                        'insurance' => $listingcategory->year,


                                        'gearbox' => $listingcategory->gearbox,
                                        'fuel_type' => $listingcategory->fuel_type,
                                        'kitchen_equipment' => $listingcategory->kitchen_equipment,
                                        'toilet' => $listingcategory->toilet,
                                        'furniture' => $listingcategory->furniture,
                                        'accessories' => $listingcategory->accessories,
                                        'more_details' => $listingcategory->more_details,

                                        // Add more specifications as needed
                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Caravansimg::where('caravan_id', $listingcategory->id)->get()->map(function ($image) {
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








                                    'recentlistings' => Caravan::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'caravans',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Caravan::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Caravan::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Caravan::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Caravan::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Caravan::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Caravan::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Caravan::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Caravan::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Caravan::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Caravan::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'caravans',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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



                break;





            case 'cars':


                        $listingcategory = Car::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,


                                    'specifications' => [
                                        'model' => $listingcategory->model,
                                        'transmission' => $listingcategory->transmission,
                                        'fuel_type' => $listingcategory->fuel_type,
                                        'number_of_doors' => $listingcategory->number_of_doors,
                                        'condition' => $listingcategory->condition,
                                        'insurance' => $listingcategory->year,
                                        'seats' => $listingcategory->seats,
                                        'more_details' => $listingcategory->more_details,


                                        // Add more specifications as needed
                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Carsimg::where('car_id', $listingcategory->id)->get()->map(function ($image) {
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









                                    'recentlistings' => Car::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'cars',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Car::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Car::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Car::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Car::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Car::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Car::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Car::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Car::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Car::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Car::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'cars',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;






            case 'motorcycles':


                        $listingcategory = Moto::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'brand' => $listingcategory->brand_name,
                                        'type' => $listingcategory->children_price,
                                        'condition' => $listingcategory->condition,


                                        'gearbox' => $listingcategory->gearbox,
                                        'insurance' => $listingcategory->insurance,
                                        'power' => $listingcategory->power,
                                        'speed' => $listingcategory->speed,
                                        'toolkit' => $listingcategory->toolkit,
                                        'intercom' => $listingcategory->intercom,
                                        'more_details' => $listingcategory->more_details,


                                        // Add more specifications as needed
                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Motosimg::where('moto_id', $listingcategory->id)->get()->map(function ($image) {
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







                                    'recentlistings' => Moto::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'motorcycles',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Moto::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews



                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Moto::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Moto::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Moto::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Moto::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Moto::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Moto::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Moto::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Moto::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Moto::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'motorcycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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





                break;





            case 'scooters':


                        $listingcategory = Scooter::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'model' => $listingcategory->model,
                                        'power' => $listingcategory->weight_capacity,
                                        'maximum_speed' => $listingcategory->maximum_speed,

                                        'condition' => $listingcategory->condition,
                                        'more_details' => $listingcategory->more_details,

                                    ],



                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Scootersimg::where('scooter_id', $listingcategory->id)->get()->map(function ($image) {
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








                                    'recentlistings' => Scooter::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'scooters',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Scooter::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Scooter::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Scooter::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Scooter::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Scooter::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Scooter::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {
                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Scooter::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Scooter::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Scooter::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Scooter::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'scooters',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;






            case 'airport-taxis':



                        $listingcategory = Taxiaeroport::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,

                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'model' => $listingcategory->model,
                                        'type' => $listingcategory->answerdetailc,
                                        'driver_name' => $listingcategory->brand_name,
                                        'vehicle_number' => $listingcategory->year,
                                        'driver_contact' => $listingcategory->detailc,




                                        'passengers' => $listingcategory->passengers,
                                        'luggage' => $listingcategory->luggage,
                                        'storage' => $listingcategory->storage,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Taxiaeroportsimg::where('taxiaeroport_id', $listingcategory->id)->get()->map(function ($image) {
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









                                    'recentlistings' => Taxiaeroport::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'airport-taxis',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),


                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Taxiaeroport::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Taxiaeroport::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Taxiaeroport::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Taxiaeroport::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Taxiaeroport::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Taxiaeroport::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {
                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Taxiaeroport::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Taxiaeroport::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Taxiaeroport::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Taxiaeroport::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'airport-taxis',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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






                break;





            case 'transportation':



                        $listingcategory = Transportation::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,

                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,


                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [

                                        'model' => $listingcategory->model,
                                        'driver_name' => $listingcategory->food_allowed,
                                        'vehicle_number' => $listingcategory->year,
                                        'type' => $listingcategory->type,


                                        'passengers' => $listingcategory->passengers,
                                        'luggage' => $listingcategory->luggage,
                                        'condition' => $listingcategory->condition,
                                        'duration' => $listingcategory->duration,
                                        'gearbox' => $listingcategory->gearbox,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Transportationsimg::where('transportation_id', $listingcategory->id)->get()->map(function ($image) {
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






                                    'recentlistings' => Transportation::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,

                                                'averageRating' => $averageRating,

                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'transportation',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),

                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Transportation::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {


                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Transportation::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Transportation::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Transportation::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Transportation::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Transportation::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Transportation::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Transportation::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Transportation::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Transportation::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'transportation',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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




                break;







            case 'bicycles':



                        $listingcategory = Velo::where('url', $url)->first();
                        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
                        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();
                        $user = User::where('id', $listingcategory->user_id)->first();


                        $userStore = Onlinestore::where('user_id', $user->id)->first();


                        // Calculate total reviews and average rating
                        $totalReviews = $reviewslistings->count();
                        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;



                        $listingsData = [

                                'type' => $category,
                                'id' => $listingcategory->id,
                                'attributes' => [
                                    'title' => $listingcategory->title,
                                    'price' => $listingcategory->price,
                                    'description' => $listingcategory->description,
                                    'startdate' => $listingcategory->startdate,
                                    'enddate' => $listingcategory->enddate,
                                    'address' => $listingcategory->address,
                                    'city' => $listingcategory->city,
                                    'phone' => $listingcategory->phone,
                                    'id' => $listingcategory->id,


                                    // QA fields
                                    'questiona'   => $listingcategory->questiona,
                                    'answera'     => $listingcategory->answera,
                                    'questionb'   => $listingcategory->questionb,
                                    'answerb'     => $listingcategory->answerb,
                                    'questionc'   => $listingcategory->questionc,
                                    'answerc'     => $listingcategory->answerc,

                                    // Policy fields
                                    'policiea'    => $listingcategory->policiea,
                                    'policieb'    => $listingcategory->policieb,
                                    'policiec'    => $listingcategory->policiec,
                                    'policied'    => $listingcategory->policied,



                                    'picture' => $listingcategory->picture,





                                    'country' => $listingcategory->country,
                                    'per' => $listingcategory->typea,
                                    'zip' => $listingcategory->zip,
                                    'category' => $category,
                                    'url' => $url,

                                    'specifications' => [
                                        'bike_type' => $listingcategory->bike_type,
                                        'seatpost' => $listingcategory->seatpost,
                                        'condition' => $listingcategory->condition,
                                        'storage' => $listingcategory->storage,
                                        'fork' => $listingcategory->fork,
                                        'gear' => $listingcategory->gear,
                                        'more_details' => $listingcategory->more_details,

                                    ],


                                    'created_at' => $listingcategory->created_at,
                                    'reservations' => $reservations->map(function ($reservation) {
                                        return [
                                            'start' => $reservation->reservationstart,
                                            'end' => $reservation->reservationsend,
                                        ];
                                    }),

                                    'reviewslistings' => $reviewslistings->map(function ($review) {

                                        $user = User::find($review->user_id);

                                        return [
                                            'id' => $review->id, // Ensure id is included

                                            'name' => $review->name,
                                            'rating' => $review->rating,
                                            'message' => $review->description,
                                            'helpful' => $review->like,
                                            'profile_image' => $user->profile_image,

                                            'created_at' => $review->created_at->toIso8601String(),


                                            'replies' => $review->reviewreply->map(function ($reply) {

                                                $replyUser = User::find($reply->user_id);

                                            return [
                                                'id' => $reply->id,
                                                'name' => $reply->name,
                                                'picture' => $reply->picture,
                                                'profile_image' => $replyUser->profile_image,
                                                'message' => $reply->message,
                                                'created_at' => $reply->created_at->toIso8601String(),
                                            ];
                                        }),




                                        ];
                                    }),




                                    'images' => Velosimg::where('velo_id', $listingcategory->id)->get()->map(function ($image) {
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







                                    'recentlistings' => Velo::orderBy('created_at', 'desc')->take(10)->get()->map(function ($recentlisting) {

                                        $user = User::where('id', $recentlisting->user_id)->first();
                                        $userStore = Onlinestore::where('user_id', $user->id)->first();

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [

                                            'attributes' => [

                                                'phone' => $recentlisting->phone,
                                                'averageRating' => $averageRating,


                                                'seller' => [
                                                    'name' => $userStore ? $userStore->name : $user->name,
                                                    'id' => $user->id,

                                                    'profile_image' => $userStore ? $userStore->profile_picture : $user->profile_image,

                                                    'created_at' => $user->created_at->toIso8601String(),

                                                ],

                                            'title' => $recentlisting->title,
                                            'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                            'city' => $recentlisting->city,
                                            'id' => $recentlisting->id,
                                            'category' => 'bicycles',
                                            'url' => $recentlisting->url,
                                            'created_at' => $recentlisting->created_at->toIso8601String(),
                                                                                                                                            'picture' => $recentlisting->picture,



                                            'images' => $recentlisting->servicesimg->map(function ($image) {
                                                return [

                                                    'picturesmall' => $image->picturesmall,
                                                    'alttext' => $image->alttext,
                                                ];
                                            }),

                                            ],

                                        ];
                                    }),


                                    'recentlistingscasablanca' => Velo::where('city', 'Casablanca')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews


                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,

                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                            ],
                                        ];
                                    }),

                                    'recentlistingsmarrakech' => Velo::where('city', 'Marrakech')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingstanger' => Velo::where('city', 'Tangier')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),




                                    'recentlistingsrabat' => Velo::where('city', 'Rabat')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsfes' => Velo::where('city', 'Fes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsagadir' => Velo::where('city', 'Agadir')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsmeknes' => Velo::where('city', 'Meknes')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),

                                    'recentlistingsojuda' => Velo::where('city', 'Oujda')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews

                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),






                                    'recentlistingskenitra' => Velo::where('city', 'Kenitra')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
                                            ],
                                        ];
                                    }),
                                    'recentlistingstetouan' => Velo::where('city', 'Tetouan')->orderBy('created_at', 'desc')->take(12)->get()->map(function ($recentlisting) {

                                        $reviews = $recentlisting->review()->orderBy('created_at')->get();
                                        $totalReviews = $reviews->count();
                                        $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Default to 5 if no reviews
                                        return [
                                            'attributes' => [
                                                'title' => $recentlisting->title,
                                                'price' => $recentlisting->price,
                                            'per' => $recentlisting->typea,
                                            'currency' => $recentlisting->currency,
                                                'city' => $recentlisting->city,
                                                'id' => $recentlisting->id,
                                                'category' => 'bicycles',
                                                'url' => $recentlisting->url,
                                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                                'picture' => $recentlisting->picture,

                                                'averageRating' => $averageRating,
                                                'totalReviews' => $totalReviews,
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


                break;






            default:
                // Default code
                break;
        }








    }






}

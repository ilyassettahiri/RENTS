<?php

namespace App\Http\Controllers\Api\V2\Front\StoreC;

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

use App\Models\Review;

use App\Models\Reviewreply;

use App\Models\Favorite;

use App\Models\Favoritestore;




use App\Models\Listingsimg;

use App\Models\Listing;
use App\Models\User;
use App\Models\Job;


use App\Models\Onlinestore;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;





use App\Models\Reservation;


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
use App\Models\Jobsimg;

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





class StoreController extends JsonApiController
{




    public function getStore(Request $request, $url)
    {


            $authuser = Auth::user();




            if ($authuser) {


                $favoritestore = Favoritestore::where('user_id', $authuser->id)->get();
                $favoriteIdstore = $favoritestore->pluck('onlinestore_id')->toArray();


                $favorites = Favorite::where('user_id', $authuser->id)->get();



                $categories = [
                    'surf' => array_filter($favorites->pluck('surf_id')->toArray()),
                    'cameras' => array_filter($favorites->pluck('camera_id')->toArray()),
                    'tours' => array_filter($favorites->pluck('photographie_id')->toArray()),
                    'apartments' => array_filter($favorites->pluck('apartment_id')->toArray()),
                    'riads' => array_filter($favorites->pluck('riad_id')->toArray()),
                    'villas' => array_filter($favorites->pluck('villa_id')->toArray()),
                    'activities' => array_filter($favorites->pluck('activity_id')->toArray()),
                    'electrical-tools' => array_filter($favorites->pluck('electricaltool_id')->toArray()),
                    'excursions' => array_filter($favorites->pluck('ladder_id')->toArray()),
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
                foreach ($categories as $category => $ids) {
                    foreach ($ids as $id) {
                        $favoriteCategories[] = [
                            'category' => $category,
                            'id' => $id,
                        ];
                    }
                }


            }






            $store = Onlinestore::where('url', $url)->first();
            $reservations = $store->reservation()->get();
            $listings = $store->listing()->get();

            $seller = User::where('id', $store->user_id)->first();


            $storereviews = $store->review()->orderBy('created_at')->get();

            $totalReviews = $storereviews->count();
            $averageRating = $totalReviews > 0 ? $storereviews->avg('rating') : 0;



            $listingsData = [


                    'type' => $store,
                    'id' => $store->id,
                    'attributes' => [
                        'name' => $store->name,
                        'description' => $store->description,

                        'address' => $store->address,
                        'city' => $store->city,
                        'id' => $store->id,

                        'phone' => $store->phone,



                        'picture' => $store->picture,

                        'profile' => $store->profile_picture,


                        'seller' => [
                            'name' => $seller->name,
                            'id' => $seller->id,

                            'profile_image' => $seller->profile_image,
                            'created_at' => $seller->created_at->toIso8601String(),

                        ],




                        'country' => $store->country,
                        'zip' => $store->zip,
                        'url' => $url,


                        'created_at' => $store->created_at,
                        'reservations' => $reservations->map(function ($reservation) {
                            return [
                                'start' => $reservation->reservationstart,
                                'end' => $reservation->reservationsend,
                            ];
                        }),

                        'storereviews' => $storereviews->map(function ($review) {
                            return [
                                'id' => $review->id, // Ensure id is included

                                'name' => $review->name,
                                'rating' => $review->rating,
                                'message' => $review->description,
                                'helpful' => $review->like,

                                'created_at' => $review->created_at->toIso8601String(),





                            ];
                        }),



                        'listings' => $listings->map(function ($listing) {


                            $images = $listing->listingsimg->map(function ($image) {
                                return [
                                    'picturesmall' => $image->picturesmall,
                                    'alttext' => $image->alttext,
                                ];
                            });

                                $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                                $totalReviews = $reviews->count();
                                $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 5; // Set default to 5 if no reviews

                                $getIdOnly = function ($listing) {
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







                                        case 'tours':
                                            $photographie = Photographie::where('url', $listing->url)->first();
                                            if ($photographie) {
                                                $listing->photographie_id = $photographie->id;
                                                $result['id'] = $photographie->id;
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

                                        case 'excursions':
                                            $ladder = Ladder::where('url', $listing->url)->first();
                                            if ($ladder) {
                                                $listing->ladder_id = $ladder->id;
                                                $result['id'] = $ladder->id;
                                            }
                                            break;

                                        case 'mechanical-tools':
                                            $mechanicaltool = Mechanicaltool::where('url', $listing->url)->first();
                                            if ($mechanicaltool) {
                                                $listing->mechanicaltool_id = $mechanicaltool->id;
                                                $result['id'] = $mechanicaltool->id;
                                            }
                                            break;



                                        case 'services':
                                            $service = Service::where('url', $listing->url)->first();
                                            if ($service) {
                                                $listing->service_id = $service->id;
                                                $result['id'] = $service->id;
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
                                };

                                $idResult = $getIdOnly($listing);



                                $getJobOrServiceType = function ($listing) {
                                    if ($listing->category === 'jobs') {
                                        $job = Job::where('url', $listing->url)->first();
                                        return $job ? $job->responsibilities : null;
                                    } elseif ($listing->category === 'services') {
                                        $service = Service::where('url', $listing->url)->first();
                                        return $service ? $service->type_service : null;
                                    } elseif ($listing->category === 'activities') {
                                        $activity = Activity::where('url', $listing->url)->first();
                                        return $activity ? $activity->type : null;
                                    } elseif ($listing->category === 'restaurants') {
                                        $restaurant = Mobilier::where('url', $listing->url)->first();
                                        return $restaurant ? $restaurant->theme : null;
                                    } elseif ($listing->category === 'excursions') {
                                        $excursion = Ladder::where('url', $listing->url)->first();
                                        return $excursion ? $excursion->tool_type : null;
                                    } elseif ($listing->category === 'tours') {
                                        $tour = Photographie::where('url', $listing->url)->first();
                                        return $tour ? $tour->brand_name : null;
                                    }
                                    return null; // Return null if category is not handled
                                };



                                $jobtype = $getJobOrServiceType($listing);


                            return [

                                'type' => 'listings',

                                'id' => $listing->id, // Ensure id is included

                                'attributes' => [
                                    'category' => $listing->category,
                                    'title' => $listing->title,
                                    'price' => $listing->price,
                                    'currency' => $listing->currency,
                                    'per' => $listing->typea,
                                    'url' => $listing->url,

                                    'city' => $listing->city,


                                    'jobtype' => $jobtype,
                                    'created_at' => $listing->created_at,
                                    //'listing_city' => $listing->city,

                                    'id' => $idResult['id'],

                                    'images' => $images,

                                    'status' => $listing->status,
                                    'picture' => $listing->picture,
                                    'user_id' => $listing->user_id,

                                    'averageRating' => $averageRating,
                                    'totalReviews' => $totalReviews,
                                ],


                            ];
                        }),





                        'total_reviews' => $totalReviews,
                        'average_rating' => round($averageRating, 1), // Rounded to one decimal place



                    ],

            ];



            // Build the response data
            $responseData = [
                'data' => $listingsData,
            ];

            // Conditionally add 'favorites' if the user is authenticated
            if (isset($favoriteCategories)) {
                $responseData['favorites'] = $favoriteCategories;
            }

            if (isset($favoriteIdstore)) {
                $responseData['favoritestore'] = $favoriteIdstore;
            }

            // Return the JSON response
            return response()->json($responseData);


    }
}

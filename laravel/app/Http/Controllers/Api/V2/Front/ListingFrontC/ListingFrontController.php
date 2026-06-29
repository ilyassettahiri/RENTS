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





use App\Models\Generaleinfo;






class ListingFrontController extends JsonApiController
{



    private function getCityRecommendations($category, $cityName)
    {
        return Listing::with('review')
            ->where('category', $category)
            ->where('city', $cityName)
            ->orderBy('created_at', 'desc')
            ->take(12)
            ->get()
            ->map(function ($recentlisting) use ($category) {
                $totalReviews = $recentlisting->review->count();
                $averageRating = $totalReviews > 0 ? $recentlisting->review->avg('rating') : 5;

                return [
                    'attributes' => [
                        'title'         => $recentlisting->title,
                        'price'         => $recentlisting->price,
                        'per'           => $recentlisting->per ?? 'day',
                        'currency'      => $recentlisting->currency ?? 'MAD',
                        'city'          => $recentlisting->city,
                        'id'            => $recentlisting->id,
                        'category'      => $category,
                        'url'           => $recentlisting->url,
                        'created_at'    => $recentlisting->created_at->toIso8601String(),
                        'picture'       => $recentlisting->picture,
                        'averageRating' => round($averageRating, 1),
                        'totalReviews'  => $totalReviews,
                    ],
                ];
            });
    }




    public function getListingsFront(Request $request, $category, $url)
    {






        $authuser = Auth::user();
        $favoriteIds = [];

        if ($authuser) {
            $favorites = Favorite::where('user_id', $authuser->id)->get();

            // 🌟 Simplified structure mapping directly to the polymorphic global table model
            $favoriteIds = $favorites->map(function ($favorite) {
                return [
                    'category' => $favorite->category ?? 'listing',
                    'id'       => $favorite->listing_id,
                ];
            })->toArray();
        }

        // 🌍 Querying your centralized table filtered dynamically by category and url parameters
        $listingcategory = Listing::with([
            'user.onlinestore',
            'reservation',
            'review.reviewreply',
            'listingsimg'
        ])
        ->where('category', $category)
        ->where('url', $url)
        ->firstOrFail();

        $reservations = $listingcategory->reservation()->orderBy('reservationstart')->get();
        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();

        $user = $listingcategory->user;
        $userStore = $user ? $user->onlinestore : null;

        // Calculate total reviews and average rating
        $totalReviews = $reviewslistings->count();
        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;










        switch ($category) {







            case 'surf':



                        $specifications = [


                                        'surf_category' => $listingcategory->surf_category,
                                        'board_types' => $listingcategory->board_types,
                                        'board_size' => $listingcategory->board_size,
                                        'wetsuits' => $listingcategory->wetsuits,
                                        'surf_other' => $listingcategory->surf_other,
                                        'more_details' => $listingcategory->more_details,









                        ];








                break;








            case 'cameras':





                        $specifications = [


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

                                    ];



















                break;








            case 'apartments':





                        $specifications = [



                                        'surface' => $listingcategory->surface,

                                        'rooms' => $listingcategory->rooms,
                                        'living_rooms' => $listingcategory->living_rooms,
                                        'bathrooms' => $listingcategory->bathrooms,
                                        'bedrooms' => $listingcategory->bedrooms,
                                        'security_system' => $listingcategory->security_system,
                                        'equipped_kitchen' => $listingcategory->equipped_kitchen,
                                        'services' => $listingcategory->services,
                                        'facilities' => $listingcategory->facilities,
                                        'amenities' => $listingcategory->amenities,
                                        'more_details' => $listingcategory->more_details,


                        ];






                break;






            case 'riads':






                        $specifications = [


                                        'security_system' => $listingcategory->security_system,
                                        'equipped_kitchen' => $listingcategory->equipped_kitchen,
                                        'rooms' => $listingcategory->rooms,
                                        'view' => $listingcategory->view,

                                        'living_rooms' => $listingcategory->living_rooms,
                                        'surface' => $listingcategory->surface,
                                        'bedrooms' => $listingcategory->bedrooms,
                                        'bathrooms' => $listingcategory->bathrooms,

                                        'services' => $listingcategory->services,
                                        'facilities' => $listingcategory->facilities,
                                        'amenities' => $listingcategory->amenities,


                                        'more_details' => $listingcategory->more_details,



                        ];





                break;







            case 'villas':




                        $specifications = [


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



                        ];






                break;








            case 'electrical-tools':






                        $specifications = [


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



                        ];






                break;









            case 'mechanical-tools':





                        $specifications = [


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



                        ];






                break;







            case 'boats':





                        $specifications = [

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



                        ];






                break;






            case 'caravans':





                        $specifications = [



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



                        ];






                break;





            case 'cars':



                        $specifications = [


                                        'model' => $listingcategory->model,
                                        'transmission' => $listingcategory->transmission,
                                        'fuel_type' => $listingcategory->fuel_type,
                                        'number_of_doors' => $listingcategory->number_of_doors,
                                        'condition' => $listingcategory->condition,
                                        'insurance' => $listingcategory->year,
                                        'seats' => $listingcategory->seats,
                                        'more_details' => $listingcategory->more_details,



                        ];







                break;






            case 'motorcycles':




                        $specifications = [



                                        'brand' => $listingcategory->brand_name,
                                        'type' => $listingcategory->type,
                                        'condition' => $listingcategory->condition,


                                        'gearbox' => $listingcategory->gearbox,
                                        'insurance' => $listingcategory->insurance,
                                        'power' => $listingcategory->power,
                                        'speed' => $listingcategory->speed,
                                        'toolkit' => $listingcategory->toolkit,
                                        'intercom' => $listingcategory->intercom,
                                        'more_details' => $listingcategory->more_details,



                        ];







                break;





            case 'scooters':





                        $specifications = [



                                        'model' => $listingcategory->model,
                                        'power' => $listingcategory->weight_capacity,
                                        'maximum_speed' => $listingcategory->maximum_speed,

                                        'condition' => $listingcategory->condition,
                                        'more_details' => $listingcategory->more_details,



                        ];







                break;






            case 'airport-taxis':




                        $specifications = [



                                        'model' => $listingcategory->model,
                                        'type' => $listingcategory->taxiType,
                                        'driverName' => $listingcategory->driver_name,
                                        'vehicleNumber' => $listingcategory->vehicle_number,
                                        'driverContact' => $listingcategory->driverContact,




                                        'passengers' => $listingcategory->passengers,
                                        'luggage' => $listingcategory->luggage,
                                        'storage' => $listingcategory->storage,
                                        'more_details' => $listingcategory->more_details,



                        ];






                break;





            case 'transportation':






                        $specifications = [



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



                        ];




                break;







            case 'bicycles':





                        $specifications = [


                                        'bike_type' => $listingcategory->bike_type,
                                        'seatpost' => $listingcategory->seatpost,
                                        'condition' => $listingcategory->condition,
                                        'storage' => $listingcategory->storage,
                                        'fork' => $listingcategory->fork,
                                        'gear' => $listingcategory->gear,
                                        'more_details' => $listingcategory->more_details,


                        ];




                break;






            default:
                // Default code
                break;
        }




        // 👥 Build Global Shared Response Body Template
        $listingsData = [
            'type' => $category,
            'id' => $listingcategory->id,
            'attributes' => [
                'title'       => $listingcategory->title,
                'price'       => $listingcategory->price,
                'description' => $listingcategory->description,
                'startdate'   => $listingcategory->startdate,
                'enddate'     => $listingcategory->enddate,
                'address'     => $listingcategory->address,
                'city'        => $listingcategory->city,
                'phone'       => $listingcategory->phone,
                'id'          => $listingcategory->id,
                'picture'     => $listingcategory->picture,
                'country'     => $listingcategory->country,
                'per'         => $listingcategory->per ?? 'day',
                'currency'    => $listingcategory->currency ?? 'MAD',
                'zip'         => $listingcategory->zip,
                'category'    => $category,
                'url'         => $url,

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

                // ✅ Dynamically injected from our switch block above
                'specifications' => $specifications,

                'created_at' => $listingcategory->created_at,

                'reservations' => $reservations->map(function ($reservation) {
                    return [
                        'start' => $reservation->reservationstart,
                        'end'   => $reservation->reservationsend,
                    ];
                }),

                'reviewslistings' => $reviewslistings->map(function ($review) {
                    $reviewUser = User::find($review->user_id);
                    return [
                        'id'            => $review->id,
                        'name'          => $review->name,
                        'rating'        => $review->rating,
                        'message'       => $review->description,
                        'helpful'       => $review->like,
                        'profile_image' => $reviewUser ? $reviewUser->profile_image : null,
                        'created_at'    => $review->created_at->toIso8601String(),

                        'replies' => $review->reviewreply->map(function ($reply) {
                            $replyUser = User::find($reply->user_id);
                            return [
                                'id'            => $reply->id,
                                'name'          => $reply->name,
                                'picture'       => $reply->picture,
                                'profile_image' => $replyUser ? $replyUser->profile_image : null,
                                'message'       => $reply->message,
                                'created_at'    => $reply->created_at->toIso8601String(),
                            ];
                        }),
                    ];
                }),

                // Polymorphic images linked from listings media gallery mapping
                'images' => $listingcategory->listingsimg->map(function ($image) {
                    return [
                        'picture' => $image->picture,
                        'alttext' => $image->alttext,
                    ];
                }),

                'seller' => [
                    'name'          => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                    'id'            => $user->id ?? null,
                    'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                    'created_at'    => $user ? $user->created_at->toIso8601String() : null,
                    'url'           => $userStore ? $userStore->url : null,
                ],

                'total_reviews'  => $totalReviews,
                'average_rating' => round($averageRating, 1),

                // Global recommendations pool fallback loop targeting requested category
                'recentlistings' => Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', $category)
                    ->orderBy('created_at', 'desc')
                    ->take(10)
                    ->get()
                    ->map(function ($recentlisting) use ($category) {
                        $recentUser = $recentlisting->user;
                        $recentStore = $recentUser ? $recentUser->onlinestore : null;

                        $totalRecentReviews = $recentlisting->review->count();
                        $recentAvgRating = $totalRecentReviews > 0 ? $recentlisting->review->avg('rating') : 5;

                        return [
                            'attributes' => [
                                'phone'         => $recentlisting->phone,
                                'averageRating' => round($recentAvgRating, 1),
                                'seller' => [
                                    'name'          => $recentStore ? $recentStore->name : ($recentUser->name ?? 'Partner Rents'),
                                    'id'            => $recentUser->id ?? null,
                                    'profile_image' => $recentStore ? $recentStore->profile_picture : ($recentUser->profile_image ?? null),
                                    'created_at'    => $recentUser ? $recentUser->created_at->toIso8601String() : null,
                                ],
                                'title'      => $recentlisting->title,
                                'price'      => $recentlisting->price,
                                'per'        => $recentlisting->per ?? 'day',
                                'currency'   => $recentlisting->currency ?? 'MAD',
                                'city'       => $recentlisting->city,
                                'id'         => $recentlisting->id,
                                'category'   => $category,
                                'url'        => $recentlisting->url,
                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                'picture'    => $recentlisting->picture,

                                'images' => $recentlisting->listingsimg->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext'      => $image->alttext,
                                    ];
                                }),
                            ],
                        ];
                    }),

                // Geo-Targeted Recommendations Arrays powered by clean helper mapping
                'recentlistingscasablanca' => $this->getCityRecommendations($category, 'Casablanca'),
                'recentlistingsmarrakech'  => $this->getCityRecommendations($category, 'Marrakech'),
                'recentlistingstanger'     => $this->getCityRecommendations($category, 'Tangier'),
                'recentlistingsrabat'      => $this->getCityRecommendations($category, 'Rabat'),
                'recentlistingsfes'        => $this->getCityRecommendations($category, 'Fes'),
                'recentlistingsagadir'     => $this->getCityRecommendations($category, 'Agadir'),
                'recentlistingsmeknes'     => $this->getCityRecommendations($category, 'Meknes'),
                'recentlistingsojuda'      => $this->getCityRecommendations($category, 'Oujda'),
                'recentlistingskenitra'    => $this->getCityRecommendations($category, 'Kenitra'),
                'recentlistingstetouan'    => $this->getCityRecommendations($category, 'Tetouan'),
            ],
        ];

        $responseData = [
            'data' => $listingsData,
        ];

        if (!empty($favoriteIds)) {
            $responseData['favorites'] = $favoriteIds;
        }

        return response()->json($responseData);






    }






}

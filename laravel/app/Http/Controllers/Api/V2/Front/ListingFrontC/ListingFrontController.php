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
            'listingsimg',
            'listable'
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


                                        'surf_category' => $listingcategory->listable?->surf_category,
                                        'board_types' => $listingcategory->listable?->board_types,
                                        'board_size' => $listingcategory->listable?->board_size,
                                        'wetsuits' => $listingcategory->listable?->wetsuits,
                                        'surf_other' => $listingcategory->listable?->surf_other,
                                        'more_details' => $listingcategory->listable?->more_details,









                        ];








                break;








            case 'cameras':





                        $specifications = [


                                        'model' => $listingcategory->listable?->photo_size,
                                        'sensor_size' => $listingcategory->listable?->sensor_size,
                                        'image_stabilization' => $listingcategory->listable?->image_stabilization,
                                        'shutter_speed' => $listingcategory->listable?->shutter_speed,
                                        'exposure_control' => $listingcategory->listable?->exposure_control,
                                        'image_resolution' => $listingcategory->listable?->image_resolution,
                                        'condition' => $listingcategory->listable?->condition,
                                        'connectivity' => $listingcategory->listable?->connectivity,
                                        'memory' => $listingcategory->listable?->memory,
                                        'lens' => $listingcategory->listable?->lens,
                                        'more_details' => $listingcategory->listable?->more_details,

                                    ];



















                break;








            case 'apartments':





                        $specifications = [



                                        'surface' => $listingcategory->listable?->surface,

                                        'rooms' => $listingcategory->listable?->rooms,
                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'security_system' => $listingcategory->listable?->security_system,
                                        'equipped_kitchen' => $listingcategory->listable?->equipped_kitchen,
                                        'services' => $listingcategory->listable?->services,
                                        'facilities' => $listingcategory->listable?->facilities,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'more_details' => $listingcategory->listable?->more_details,


                        ];






                break;






            case 'riads':






                        $specifications = [


                                        'security_system' => $listingcategory->listable?->security_system,
                                        'equipped_kitchen' => $listingcategory->listable?->equipped_kitchen,
                                        'rooms' => $listingcategory->listable?->rooms,
                                        'view' => $listingcategory->listable?->view,

                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'surface' => $listingcategory->listable?->surface,
                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,

                                        'services' => $listingcategory->listable?->services,
                                        'facilities' => $listingcategory->listable?->facilities,
                                        'amenities' => $listingcategory->listable?->amenities,


                                        'more_details' => $listingcategory->listable?->more_details,



                        ];





                break;







            case 'villas':




                        $specifications = [


                                        'surface' => $listingcategory->listable?->surface,
                                        'rooms' => $listingcategory->listable?->rooms,
                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'view' => $listingcategory->listable?->view,
                                        'security_system' => $listingcategory->listable?->security_system,
                                        'facilities' => $listingcategory->listable?->facilities,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'services' => $listingcategory->listable?->services,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;








            case 'electrical-tools':






                        $specifications = [


                                        'tool_type' => $listingcategory->listable?->tool_type,
                                        'condition' => $listingcategory->listable?->condition,
                                        'voltage' => $listingcategory->listable?->voltage,
                                        'amperage' => $listingcategory->listable?->amperage,
                                        'cord_length' => $listingcategory->listable?->cord_length,
                                        'battery_life' => $listingcategory->listable?->battery_life,
                                        'display' => $listingcategory->listable?->display,
                                        'frequency' => $listingcategory->listable?->frequency,
                                        'temperature' => $listingcategory->listable?->temperature,
                                        'voltage_sensing_ranges' => $listingcategory->listable?->voltage_sensing_ranges,
                                        'detector' => $listingcategory->listable?->detector,
                                        'operating_altitude' => $listingcategory->listable?->operating_altitude,
                                        'compatible' => $listingcategory->listable?->compatible,
                                        'bending_angle' => $listingcategory->listable?->bending_angle,
                                        'accessories' => $listingcategory->listable?->accessories,
                                        'style' => $listingcategory->listable?->style,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;









            case 'mechanical-tools':





                        $specifications = [


                                        'tool_type' => $listingcategory->listable?->tool_type,
                                        'condition' => $listingcategory->listable?->condition,
                                        'power_source' => $listingcategory->listable?->power_source,
                                        'voltage' => $listingcategory->listable?->voltage,
                                        'battery_life' => $listingcategory->listable?->battery_life,
                                        'blade_diameter' => $listingcategory->listable?->blade_diameter,
                                        'material' => $listingcategory->listable?->material,
                                        'style' => $listingcategory->listable?->style,
                                        'cutting_width' => $listingcategory->listable?->cutting_width,
                                        'carburetor_type' => $listingcategory->listable?->carburetor_type,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;







            case 'boats':





                        $specifications = [

                                        'boat_type' => $listingcategory->listable?->boat_type,
                                        'capacity' => $listingcategory->listable?->capacity,
                                        'cabins' => $listingcategory->listable?->cabins,
                                        'berths_in_cabin' => $listingcategory->listable?->berths_in_cabin,
                                        'cruising_time' => $listingcategory->listable?->cruising_time,
                                        'length' => $listingcategory->listable?->length,
                                        'security' => $listingcategory->listable?->security,
                                        'navigation' => $listingcategory->listable?->navigation,
                                        'kitchen_equipment' => $listingcategory->listable?->kitchen_equipment,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;






            case 'caravans':





                        $specifications = [



                                        'model' => $listingcategory->listable?->model,
                                        'sleeping_spaces' => $listingcategory->listable?->bedlinen,
                                        'pets' => $listingcategory->listable?->minimum_age,
                                        'insurance' => $listingcategory->listable?->year,


                                        'gearbox' => $listingcategory->listable?->gearbox,
                                        'fuel_type' => $listingcategory->listable?->fuel_type,
                                        'kitchen_equipment' => $listingcategory->listable?->kitchen_equipment,
                                        'toilet' => $listingcategory->listable?->toilet,
                                        'furniture' => $listingcategory->listable?->furniture,
                                        'accessories' => $listingcategory->listable?->accessories,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;





            case 'cars':



                        $specifications = [


                                        'model' => $listingcategory->listable?->model,
                                        'transmission' => $listingcategory->listable?->transmission,
                                        'fuel_type' => $listingcategory->listable?->fuel_type,
                                        'number_of_doors' => $listingcategory->listable?->number_of_doors,
                                        'condition' => $listingcategory->listable?->condition,
                                        'insurance' => $listingcategory->listable?->year,
                                        'seats' => $listingcategory->listable?->seats,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];







                break;






            case 'motorcycles':




                        $specifications = [



                                        'brand' => $listingcategory->listable?->brand_name,
                                        'type' => $listingcategory->listable?->type,
                                        'condition' => $listingcategory->listable?->condition,


                                        'gearbox' => $listingcategory->listable?->gearbox,
                                        'insurance' => $listingcategory->listable?->insurance,
                                        'power' => $listingcategory->listable?->power,
                                        'speed' => $listingcategory->listable?->speed,
                                        'toolkit' => $listingcategory->listable?->toolkit,
                                        'intercom' => $listingcategory->listable?->intercom,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];







                break;





            case 'scooters':





                        $specifications = [



                                        'model' => $listingcategory->listable?->model,
                                        'power' => $listingcategory->listable?->weight_capacity,
                                        'maximum_speed' => $listingcategory->listable?->maximum_speed,

                                        'condition' => $listingcategory->listable?->condition,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];







                break;






            case 'airport-taxis':




                        $specifications = [



                                        'model' => $listingcategory->listable?->model,
                                        'type' => $listingcategory->listable?->taxiType,
                                        'driverName' => $listingcategory->listable?->driver_name,
                                        'vehicleNumber' => $listingcategory->listable?->vehicle_number,
                                        'driverContact' => $listingcategory->listable?->driverContact,




                                        'passengers' => $listingcategory->listable?->passengers,
                                        'luggage' => $listingcategory->listable?->luggage,
                                        'storage' => $listingcategory->listable?->storage,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;





            case 'transportation':






                        $specifications = [



                                        'model' => $listingcategory->listable?->model,
                                        'driver_name' => $listingcategory->listable?->food_allowed,
                                        'vehicle_number' => $listingcategory->listable?->year,
                                        'type' => $listingcategory->listable?->type,


                                        'passengers' => $listingcategory->listable?->passengers,
                                        'luggage' => $listingcategory->listable?->luggage,
                                        'condition' => $listingcategory->listable?->condition,
                                        'duration' => $listingcategory->listable?->duration,
                                        'gearbox' => $listingcategory->listable?->gearbox,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];




                break;







            case 'bicycles':





                        $specifications = [


                                        'bike_type' => $listingcategory->listable?->bike_type,
                                        'seatpost' => $listingcategory->listable?->seatpost,
                                        'condition' => $listingcategory->listable?->condition,
                                        'storage' => $listingcategory->listable?->storage,
                                        'fork' => $listingcategory->listable?->fork,
                                        'gear' => $listingcategory->listable?->gear,
                                        'more_details' => $listingcategory->listable?->more_details,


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

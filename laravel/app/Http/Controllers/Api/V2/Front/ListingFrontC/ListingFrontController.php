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









use App\Models\Tour  ;
























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;
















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



        /** Cities shown in "listings in other cities" on a listing page (response key => city). */
        private const RECOMMENDATION_CITIES = [
            'recentlistingsmarrakech' => 'marrakech', 'recentlistingsagadir' => 'agadir',
            'recentlistingscasablanca' => 'casablanca', 'recentlistingstanger' => 'tangier',
            'recentlistingsrabat' => 'rabat', 'recentlistingstaghazout' => 'taghazout',
            'recentlistingstamraght' => 'tamraght', 'recentlistingsessaouira' => 'essaouira',
            'recentlistingsouarzazate' => 'ouarzazate', 'recentlistingsimsouane' => 'imsouane',
        ];

        /**
         * The 8 newest listings of this category in each of those cities, keyed like the response.
         * One query picks them (8 per city, newest first) instead of one or two queries per city
         * (10 to 20 on every listing page). Same filters as before: the public-page scopes still
         * apply (paused, unapproved or unpaid stores, deleted listings are left out).
         */
        private function getCityRecommendations($category): array
        {
            $ranked = Listing::query()
                ->select('listings.id', 'listings.city')
                ->selectRaw('ROW_NUMBER() OVER (PARTITION BY listings.city ORDER BY listings.created_at DESC, listings.id DESC) AS city_rank')
                ->where('category', $category)
                ->whereIn('city', array_values(self::RECOMMENDATION_CITIES));
            $ids = \Illuminate\Support\Facades\DB::query()->fromSub($ranked, 'ranked')->where('city_rank', '<=', 8)->pluck('id');

            $listings = $ids->isEmpty() ? collect() : Listing::query()
                ->whereIn('id', $ids)
                ->withCount('review')
                ->withAvg('review', 'rating')
                ->orderBy('created_at', 'desc')
                ->orderBy('id', 'desc')
                ->get()
                ->groupBy('city');

            $result = [];
            foreach (self::RECOMMENDATION_CITIES as $key => $city) {
                $result[$key] = ($listings[$city] ?? collect())->map(function ($recentlisting) use ($category) {
                    $totalReviews = (int) $recentlisting->review_count;
                    $averageRating = $totalReviews > 0 ? (float) $recentlisting->review_avg_rating : 0; // 0 = no reviews yet
                    return [
                        'attributes' => [
                            'title'         => $recentlisting->title,
                            'price'         => $recentlisting->price,
                            ...\App\Models\Listing::longStayAttributes($recentlisting), // weekly / monthly price per day
                            'per'           => $recentlisting->per ?? 'day',
                            'currency'      => $recentlisting->currency ?? 'MAD',
                            'city'          => $recentlisting->city,
                            'id'            => $recentlisting->id,
                            'category'      => $category,
                            'url'           => $recentlisting->url,
                            'meta_description'    => $recentlisting->meta_description,
                            'created_at'    => $recentlisting->created_at->toIso8601String(),
                            'picture'       => $recentlisting->picture,
                            'averageRating' => round($averageRating, 1),
                            'totalReviews'  => $totalReviews,
                        ],
                    ];
                })->values();
            }
            return $result;
        }

    public function getListingsFront(Request $request, $category, $url)
    {






        $authuser = Auth::user();
        $favoriteIds = [];

        if ($authuser) {
            $favoriteIds = Favorite::where('user_id', $authuser->id)
                ->pluck('listing_id')
                ->map(fn($id) => (int)$id)
                ->toArray();
        }


        // 🌍 Querying your centralized table filtered dynamically by category and url parameters
        $listingcategory = \App\Models\Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)->with([
            'user.onlinestore',
            'reservation',
            'review.reviewreply',
            'listingsimg',
            'listable'
        ])
        ->where('category', $category)
        ->where('url', $url)
        ->firstOrFail();

        $reviewslistings = $listingcategory->review()->orderBy('created_at')->get();

        // Same statuses the checkout's double-booking check treats as taken
        // (ReservationFrontController::BLOCKING_STATUSES), so the calendar and checkout agree.
        $reservations = $listingcategory->reservation()
        ->whereIn('status', ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'])
        ->orderBy('reservationstart')
        ->get();

        $user = $listingcategory->user;
        $userStore = $user ? $user->onlinestore : null;

        // Calculate total reviews and average rating
        $totalReviews = $reviewslistings->count();
        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;

        // Categories without their own specifications below (services, activities, tours...)
        // crashed with "Undefined variable $specifications" (HTTP 500).
        $specifications = [];










        switch ($category) {







            case 'surf':



                        $specifications = [


                                        'brand' => $listingcategory->listable?->brand,
                                        'type' => $listingcategory->listable?->type,
                                        'board_type' => $listingcategory->listable?->board_type,
                                        'board_size' => $listingcategory->listable?->board_size,
                                        'volume' => $listingcategory->listable?->volume,
                                        'fin_system' => $listingcategory->listable?->fin_system,

                                        'wetsuit' => $listingcategory->listable?->wetsuit,
                                        'accessories' => $listingcategory->listable?->accessories,
                                        'condition' => $listingcategory->listable?->condition,
                                        'includes' => $listingcategory->listable?->includes,
                                        'more_details' => $listingcategory->listable?->more_details,









                        ];








                break;











            case 'apartments':





                        $specifications = [



                                        'rooms' => $listingcategory->listable?->rooms,

                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'surface' => $listingcategory->listable?->surface,
                                        'floors' => $listingcategory->listable?->floors,
                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'security_system' => $listingcategory->listable?->security_system,
                                        'equipped_kitchen' => $listingcategory->listable?->equipped_kitchen,
                                        'view' => $listingcategory->listable?->view,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'services' => $listingcategory->listable?->services,
                                        'facilities' => $listingcategory->listable?->facilities,

                                        'more_details' => $listingcategory->listable?->more_details,


                        ];






                break;






            case 'riads':






                        $specifications = [


                                        'rooms' => $listingcategory->listable?->rooms,
                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'surface' => $listingcategory->listable?->surface,
                                        'floors' => $listingcategory->listable?->floors,

                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'security_system' => $listingcategory->listable?->security_system,
                                        'equipped_kitchen' => $listingcategory->listable?->equipped_kitchen,

                                        'view' => $listingcategory->listable?->view,
                                        'services' => $listingcategory->listable?->services,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'facilities' => $listingcategory->listable?->facilities,

                                        'more_details' => $listingcategory->listable?->more_details,



                        ];





                break;







            case 'villas':




                        $specifications = [


                                        'rooms' => $listingcategory->listable?->rooms,
                                        'living_rooms' => $listingcategory->listable?->living_rooms,
                                        'surface' => $listingcategory->listable?->surface,
                                        'floors' => $listingcategory->listable?->floors,
                                        'bedrooms' => $listingcategory->listable?->bedrooms,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'security_system' => $listingcategory->listable?->security_system,
                                        'equipped_kitchen' => $listingcategory->listable?->equipped_kitchen,
                                        'view' => $listingcategory->listable?->view,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'facilities' => $listingcategory->listable?->facilities,
                                        'services' => $listingcategory->listable?->services,

                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;








            case 'boats':





                        $specifications = [

                                        'brand' => $listingcategory->listable?->brand,
                                        'type' => $listingcategory->listable?->type,
                                        'capacity' => $listingcategory->listable?->capacity,
                                        'cabins' => $listingcategory->listable?->cabins,
                                        'bathrooms' => $listingcategory->listable?->bathrooms,
                                        'length' => $listingcategory->listable?->length,
                                        'cruising_time' => $listingcategory->listable?->cruising_time,
                                        'security' => $listingcategory->listable?->security,
                                        'kitchen_equipment' => $listingcategory->listable?->kitchen_equipment,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;






            case 'caravans':





                        $specifications = [



                                        'brand' => $listingcategory->listable?->brand,
                                        'model' => $listingcategory->listable?->model,
                                        'transmission' => $listingcategory->listable?->transmission,
                                        'fuel' => $listingcategory->listable?->fuel,


                                        'kitchen_equipment' => $listingcategory->listable?->kitchen_equipment,
                                        'seats' => $listingcategory->listable?->seats,
                                        'beds' => $listingcategory->listable?->beds,
                                        'minimum_age' => $listingcategory->listable?->minimum_age,
                                        'accessories' => $listingcategory->listable?->accessories,
                                        'furniture' => $listingcategory->listable?->furniture,
                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;





            case 'cars':



                        $specifications = [


                                        'brand' => $listingcategory->listable?->brand,
                                        'model' => $listingcategory->listable?->model,
                                        'year' => $listingcategory->listable?->year,
                                        'transmission' => $listingcategory->listable?->transmission,
                                        'fuel' => $listingcategory->listable?->fuel,
                                        'insurance' => $listingcategory->listable?->insurance,
                                        'seats' => $listingcategory->listable?->seats,

                                        'amenities' => $listingcategory->listable?->amenities,

                                        'more_details' => $listingcategory->listable?->more_details,



                        ];







                break;






            case 'motorcycles':




                        $specifications = [



                                        'brand'                         => $listingcategory->listable?->brand,
                                        'model'                         => $listingcategory->listable?->model,
                                        'type'                          => $listingcategory->listable?->type,
                                        'transmission'                       => $listingcategory->listable?->transmission,
                                        'autonomy'                      => $listingcategory->listable?->autonomy,
                                        'fuel'                         => $listingcategory->listable?->fuel,
                                        'clothing'                      => $listingcategory->listable?->clothing,
                                        'insurance'                     => $listingcategory->listable?->insurance,

                                        // Numeric fields
                                        'year'                          => $listingcategory->listable?->year,
                                        'speed'                         => $listingcategory->listable?->speed,
                                        'engine'                     => $listingcategory->listable?->engine,

                                        // Boolean fields
                                        'includes_top_box'              => (bool) $listingcategory->listable?->includes_top_box,
                                        'has_surf_rack'                 => (bool) $listingcategory->listable?->has_surf_rack,
                                        'requires_motorcycle_license'   => (bool) $listingcategory->listable?->requires_motorcycle_license,
                                        'more_details'                  => $listingcategory->listable?->more_details,


                        ];







                break;





            case 'scooters':





                        $specifications = [


                                        'brand' => $listingcategory->listable?->brand,

                                        'model' => $listingcategory->listable?->model,

                                        'year' => $listingcategory->listable?->year,

                                        'transmission' => $listingcategory->listable?->transmission,

                                        'autonomy' => $listingcategory->listable?->autonomy,


                                        'charging time' => $listingcategory->listable?->charging_time,
                                        'fuel' => $listingcategory->listable?->fuel,
                                        'speed' => $listingcategory->listable?->speed,

                                        'more_details' => $listingcategory->listable?->more_details,



                        ];







                break;






            case 'airport-taxis':




                        $specifications = [




                                        'brand' => $listingcategory->listable?->brand,
                                        'model' => $listingcategory->listable?->model,
                                        'type' => $listingcategory->listable?->taxiType,
                                        'driver_name' => $listingcategory->listable?->driver_name,
                                        'driver_contact' => $listingcategory->listable?->driver_contact,




                                        'passengers' => $listingcategory->listable?->passengers,
                                        'luggage' => $listingcategory->listable?->luggage,
                                        'storage' => $listingcategory->listable?->storage,
                                        'language' => $listingcategory->listable?->language,

                                        'more_details' => $listingcategory->listable?->more_details,



                        ];






                break;





            case 'transportation':






                        $specifications = [



                                        'brand' => $listingcategory->listable?->brand,
                                        'model' => $listingcategory->listable?->model,
                                        'year' => $listingcategory->listable?->year,
                                        'type' => $listingcategory->listable?->type,
                                        'passengers' => $listingcategory->listable?->passengers,
                                        'luggage' => $listingcategory->listable?->luggage,


                                        'duration' => $listingcategory->listable?->duration,
                                        'driver_name' => $listingcategory->listable?->driver_name,
                                        'driver_contact' => $listingcategory->listable?->driver_contact,
                                        'language' => $listingcategory->listable?->language,
                                        'amenities' => $listingcategory->listable?->amenities,
                                        'more_details' => $listingcategory->listable?->more_details,




                        ];




                break;







            case 'bicycles':





                        $specifications = [


                                        'brand' => $listingcategory->listable?->brand,
                                        'type' => $listingcategory->listable?->type,
                                        'propulsion' => $listingcategory->listable?->propulsion,
                                        'autonomy' => $listingcategory->listable?->autonomy,
                                        'battery_capacity' => $listingcategory->listable?->battery_capacity,
                                        'seatpost' => $listingcategory->listable?->seatpost,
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
                // false when the seller paused the listing: the page says it's unavailable, no booking form
                'bookable'    => $listingcategory->isPubliclyVisible(),
                'price'       => $listingcategory->price,
                // Lower prices per day from 7 / 30 days, or null (Listing::longStayPrices)
                'weekly_price'  => $listingcategory->longStayPrices()['weekly'],
                'monthly_price' => $listingcategory->longStayPrices()['monthly'],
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
                // The stored slug, not the request's spelling: MySQL matched /RdFFF-1439 case-
                // insensitively, so the site could not tell it was a duplicate address.
                'url'         => $listingcategory->url ?? $url,

                'is_favorited'  => in_array($listingcategory->id, $favoriteIds),
                // travellers who saved it (App\Support\Popularity): "Saved by N travellers"
                'saves' => \App\Support\Popularity::savesFor($listingcategory->id),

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
                'meta_description'    => $listingcategory->meta_description,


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

                        'replies' => $review->reviewreply->map(function ($reply) use ($review) {
                            $replyUser = User::find($reply->user_id);
                            return [
                                'id'            => $reply->id,
                                'name'          => \App\Support\ReplyAuthor::name($reply, $review), // the company's name for its own replies
                                'picture'       => \App\Support\ReplyAuthor::picture($reply, $review),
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
                    // "Verified company" badge: rents.ma checked its company documents
                    'verified'      => \App\Support\StoreVerification::isVerified($userStore),
                ],

                'total_reviews'  => $totalReviews,
                'average_rating' => round($averageRating, 1),

                // Global recommendations pool fallback loop targeting requested category
                'recentlistings' => Listing::with(['user.onlinestore', 'review', 'listingsimg'])
                    ->where('category', $category)
                    ->orderBy('created_at', 'desc')
                    ->take(10)
                    ->get()
                    ->map(function ($recentlisting) use ($category, $favoriteIds) {
                        $recentUser = $recentlisting->user;
                        $recentStore = $recentUser ? $recentUser->onlinestore : null;

                        $totalRecentReviews = $recentlisting->review->count();
                        $recentAvgRating = $totalRecentReviews > 0 ? $recentlisting->review->avg('rating') : 0; // 0 = no reviews yet (it used to fake a 5)

                        return [
                            'attributes' => [
                                'phone'         => $recentlisting->phone,
                                'averageRating' => round($recentAvgRating, 1),
                                'totalReviews' => $totalRecentReviews,
                                'seller' => [
                                    'name'          => $recentStore ? $recentStore->name : ($recentUser->name ?? 'Partner Rents'),
                                    'verified'      => \App\Support\StoreVerification::isVerified($recentStore), // badge on the listing card
                                    'id'            => $recentUser->id ?? null,
                                    'profile_image' => $recentStore ? $recentStore->profile_picture : ($recentUser->profile_image ?? null),
                                    'created_at'    => $recentUser ? $recentUser->created_at->toIso8601String() : null,
                                ],
                                'title'      => $recentlisting->title,
                                'price'      => $recentlisting->price,
                                ...\App\Models\Listing::longStayAttributes($recentlisting), // weekly / monthly price per day
                                'per'        => $recentlisting->per ?? 'day',
                                'currency'   => $recentlisting->currency ?? 'MAD',
                                'city'       => $recentlisting->city,
                                'id'         => $recentlisting->id,
                                'category'   => $category,
                                'url'        => $recentlisting->url,
                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                'picture'    => $recentlisting->picture,
                                'is_favorited'  => in_array($recentlisting->id, $favoriteIds),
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



            ],
        ];

        // "Listings in other cities" (10 lists, same keys as before), built with one query
        $listingsData['attributes'] += $this->getCityRecommendations($category);

        $responseData = [
            'data' => $listingsData,
        ];



        return response()->json($responseData);






    }






}

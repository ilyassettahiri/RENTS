<?php

namespace App\Http\Controllers\Api\V2\Front\BusinessC;

use Illuminate\Support\Facades\DB;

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


use App\Models\Listing;

use App\Models\Favorite;
use App\Models\User;











use App\Models\Surf  ;









use App\Models\Tour  ;

use App\Models\Excursion  ;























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

use App\Models\Favoritestore;









































































use App\Models\Onlinestore;






class SearchBusinessController extends JsonApiController
{



    /**
     * Number of public listings in a store and how many per category, e.g.
     * ['listingsCount' => 123, 'listingCategories' => ['cars' => 37, 'motorcycles' => 34, ...]].
     * Paused listings are left out by the public.listings middleware (HidePausedListings).
     */
    protected function listingSummary($business): array
    {
        $categories = $business->listing()->pluck('category')->filter()->countBy()->sortDesc();

        return [
            'listingsCount' => $categories->sum(),
            'listingCategories' => $categories->all(),
        ];
    }

    public function getSearchBusinessListings(Request $request)
    {



        $searchKeyword = $request->query('searchKeyword');

        $page = $request->query('page', 1);




        $perPage = 32;

        $authuser = Auth::user();


        $favoriteIds = [];

        if ($authuser) {
            $favorites = Favoritestore::where('user_id', $authuser->id)->get();
            $favoriteIds = $favorites->pluck('onlinestore_id')->toArray();


        }



        if ($request->has('searchCategories')) {

            $category = strtolower($request->input('searchCategories'));



            $query = Onlinestore::query();




            // Apply location search if present
            if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {

                $query->where('city', 'like', '%' . $request->input('searchLocation') . '%');
            }

            // Most saved by travellers first (App\Support\Popularity), then the newest
            $query->select('onlinestores.*', DB::raw('coalesce(saves.saves, 0) as saves'))
                ->leftJoinSub(\App\Support\Popularity::storeSaves(), 'saves', 'saves.id', '=', 'onlinestores.id')
                ->orderByDesc('saves')
                ->orderBy('onlinestores.created_at', 'desc');

            $businesslist = $query->paginate($perPage, ['*'], 'page', $page);






            $businessData = $businesslist->map(function ($business) {
                $user = User::where('id', $business->user_id)->first();


                $storereviews = $business->review()->orderBy('created_at')->get();

                $totalReviews = $storereviews->count();
                $averageRating = $totalReviews > 0 ? $storereviews->avg('rating') : 0;


                return [
                    'type' => 'business',
                    'id' => $business->id,
                    'attributes' => [
                        'name' => $business->name,
                        'verified' => \App\Support\StoreVerification::isVerified($business), // "Verified company" badge
                        'description' => $business->description,
                        'city' => $business->city,
                        'id' => $business->id,
                        'phone' => $business->phone,
                        'category' => $business->type,


                        'totalReviews' => $totalReviews,
                        'saves' => (int) ($business->saves ?? 0),
                        'averageRating' => round($averageRating, 1),

                        // What the store rents, for the store cards ("123 listings: cars, scooters...")
                        ...$this->listingSummary($business),


                        'url' => $business->url,
                        'created_at' => $business->created_at,
                        'picture' => $business->picture,

                        'profile' => $business->profile_picture,

                        'seller' => [
                            'name' => $user->name,
                            'id' => $user->id,

                            'profile_image' => $user->profile_image,
                            'created_at' => $user->created_at->toIso8601String(),

                        ],


                    ],
                ];
            });




            // Ensure JSON:API compliance
            $responseData = [
                'data' => $businessData,

                'pagination' => [
                    'total' => $businesslist->total(),
                    'perPage' => $businesslist->perPage(),
                    'currentPage' => $businesslist->currentPage(),
                    'lastPage' => $businesslist->lastPage(),
                ],
            ];

            // Conditionally add 'favorites' key if user is authenticated
            if (isset($favoriteIds)) {
                $responseData['favorites'] = $favoriteIds;
            }

            return response()->json($responseData);







        } else {


            $query = Onlinestore::query();

            if ($request->has('searchLocation') && $request->input('searchLocation') !== '' && $request->input('searchLocation') !== 'null') {
                $query->where(function($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->input('searchKeyword') . '%')
                      ->where('city', 'like', '%' . $request->input('searchLocation') . '%');
                });
            } else {
                $query->where('name', 'like', '%' . $request->input('searchKeyword') . '%');
            }

            // Most saved by travellers first (App\Support\Popularity), then the newest
            $query->select('onlinestores.*', DB::raw('coalesce(saves.saves, 0) as saves'))
                ->leftJoinSub(\App\Support\Popularity::storeSaves(), 'saves', 'saves.id', '=', 'onlinestores.id')
                ->orderByDesc('saves')
                ->orderBy('onlinestores.created_at', 'desc');

            $businesslist = $query->paginate($perPage, ['*'], 'page', $page);




            $businessData = $businesslist->map(function ($business) {
                $user = User::where('id', $business->user_id)->first();


                $storereviews = $business->review()->orderBy('created_at')->get();

                $totalReviews = $storereviews->count();
                $averageRating = $totalReviews > 0 ? $storereviews->avg('rating') : 0;


                return [
                    'type' => 'business',
                    'id' => $business->id,
                    'attributes' => [
                        'name' => $business->name,
                        'verified' => \App\Support\StoreVerification::isVerified($business), // "Verified company" badge
                        'description' => $business->description,
                        'city' => $business->city,
                        'id' => $business->id,
                        'phone' => $business->phone,
                        'category' => $business->type,


                        'totalReviews' => $totalReviews,
                        'saves' => (int) ($business->saves ?? 0),
                        'averageRating' => round($averageRating, 1),

                        // What the store rents, for the store cards ("123 listings: cars, scooters...")
                        ...$this->listingSummary($business),


                        'url' => $business->url,
                        'created_at' => $business->created_at,
                        'picture' => $business->picture,

                        'profile' => $business->profile_picture,

                        'seller' => [
                            'name' => $user->name,
                            'id' => $user->id,

                            'profile_image' => $user->profile_image,
                            'created_at' => $user->created_at->toIso8601String(),

                        ],


                    ],
                ];
            });





            // Ensure JSON:API compliance
            $responseData = [
                'data' => $businessData,

                'pagination' => [
                    'total' => $businesslist->total(),
                    'perPage' => $businesslist->perPage(),
                    'currentPage' => $businesslist->currentPage(),
                    'lastPage' => $businesslist->lastPage(),
                ],
            ];

            // Conditionally add 'favorites' key if user is authenticated
            if (isset($favoriteIds)) {
                $responseData['favorites'] = $favoriteIds;
            }

            return response()->json($responseData);





        }






    }





}

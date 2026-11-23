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



use App\Models\Onlinestore;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;





class StoreController extends JsonApiController
{




    public function getStore(Request $request, $url)
    {


            $authuser = Auth::user();










            $store = Onlinestore::where('url', $url)->first();

            // Unknown store: answer 404 (it used to crash with a 500 on $store->reservation()).
            if (!$store) {
                return response()->json(['error' => 'Store not found'], 404);
            }

            $reservations = $store->reservation()->get();
            $listings = $store->listing()->get();

            $seller = User::where('id', $store->user_id)->first();


            $storereviews = $store->review()->orderBy('created_at')->get();

            $totalReviews = $storereviews->count();
            $averageRating = $totalReviews > 0 ? $storereviews->avg('rating') : 0;



            $isStoreFavorited = false;
            $favoriteListingIds = [];

            if ($authuser) {

                $isStoreFavorited = Favoritestore::where('user_id', $authuser->id)
                    ->where('onlinestore_id', $store->id)
                    ->exists();


                $favoriteListingIds = Favorite::where('user_id', $authuser->id)
                    ->pluck('listing_id')
                    ->toArray();
            }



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


                        'is_favorited' => $isStoreFavorited,

                        'picture' => $store->picture,

                        'profile' => $store->profile_picture,
                        'meta_description'    => $store->meta_description,



                        'seller' => [
                            'name' => $seller->name,
                            'id' => $seller->id,

                            'profile_image' => $seller->profile_image,
                            'created_at' => $seller->created_at->toIso8601String(),

                        ],




                        'country' => $store->country,
                        'zip' => $store->zip,
                        // Stored address, not the requested one (the lookup ignores case, so "First-Store"
                        // came back as the url and the page used it as its canonical)
                        'url' => $store->url ?? $url,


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



                        'listings' => $listings->map(function ($listing) use ($favoriteListingIds) {


                            $images = $listing->listingsimg->map(function ($image) {
                                return [
                                    'picturesmall' => $image->picturesmall,
                                    'alttext' => $image->alttext,
                                ];
                            });

                                $reviews = $listing->review()->orderBy('created_at')->get(); // Adjust this to use the appropriate relationship
                                $totalReviews = $reviews->count();
                                $averageRating = $totalReviews > 0 ? $reviews->avg('rating') : 0; // 0 = no reviews yet (it used to fake a 5)






                            return [

                                'type' => 'listings',

                                'id' => $listing->id, // Ensure id is included

                                'attributes' => [
                                    'category' => $listing->category,
                                    'title' => $listing->title,
                                    'price' => $listing->price,
                                    'currency' => $listing->currency,
                                    'per' => $listing->per,
                                    'url' => $listing->url,

                                    'city' => $listing->city,

                                    'id' => $listing->id,

                                    'created_at' => $listing->created_at,



                                    'images' => $images,

                                    'status' => $listing->status,
                                    'picture' => $listing->picture,
                                    'user_id' => $listing->user_id,

                                    'averageRating' => $averageRating,
                                    'totalReviews' => $totalReviews,
                                    'is_favorited' => in_array($listing->id, $favoriteListingIds),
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



            // Return the JSON response
            return response()->json($responseData);


    }



}

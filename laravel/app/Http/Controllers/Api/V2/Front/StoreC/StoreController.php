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

            // Photos and review counts in one query each (it ran 2 queries per listing: ~250 for
            // a store with 123 listings).
            $listings = $store->listing()
                ->with(['listingsimg:id,listing_id,picturesmall'])
                ->withCount('review')
                ->withAvg('review', 'rating')
                ->get();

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


                    // Security: this was the whole record ($store), which put the owner's private data (CIN /
                    // passport, patente, email, phone...) on a public page. A plain type name is enough.
                    'type' => 'stores',
                    'id' => $store->id,
                    'attributes' => [
                        'name' => $store->name,
                        'description' => $store->description,

                        'address' => $store->address,
                        'city' => $store->city,
                        'id' => $store->id,

                        'phone' => $store->phone,


                        'is_favorited' => $isStoreFavorited,
                        // "Verified company" badge: rents.ma checked its company documents
                        'verified' => \App\Support\StoreVerification::isVerified($store),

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
                        // Was every booking date of the store (cancelled and past ones too), on a public
                        // page: competitors could read a company's bookings. Nothing used it; kept
                        // empty so the response shape doesn't change.
                        'reservations' => [],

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


                            // Cards only read picturesmall (the long alt texts made big stores ~240 KB)
                            $images = $listing->listingsimg->map(fn ($image) => ['picturesmall' => $image->picturesmall])->values();
                            $totalReviews = (int) $listing->review_count;
                            $averageRating = $totalReviews > 0 ? (float) $listing->review_avg_rating : 0; // 0 = no reviews yet






                            return [

                                'type' => 'listings',

                                'id' => $listing->id, // Ensure id is included

                                'attributes' => [
                                    'category' => $listing->category,
                                    'title' => $listing->title,
                                    'price' => $listing->price,
                                    ...\App\Models\Listing::longStayAttributes($listing), // weekly / monthly price per day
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

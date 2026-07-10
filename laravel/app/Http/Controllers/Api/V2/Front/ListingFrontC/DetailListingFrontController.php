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











































































use App\Models\Generaleinfo;





class DetailListingFrontController extends JsonApiController
{



    public function createReview(Request $request, $category, $url)
    {
        // Validate the request data
        $validatedData = $request->validate([
            'name'        => 'required|string|max:255',
            'email'       => 'required|email|max:255',
            'description' => 'required|string|max:255',
            'rating'      => 'required|numeric|min:1|max:5',
        ]);

        // 🌍 Look up the target item instantly using your centralized global listings index
        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->firstOrFail(); // Safe fallback: automatically throws a 404 if not found

        // Create the review directly using the parent listing details
        $review = Review::create([
            'name'            => $validatedData['name'],
            'rating'          => $validatedData['rating'],
            'email'           => $validatedData['email'],


            'description'     => $validatedData['description'],
            'user_id'         => $listing->user_id,
            'listing_id'         => $listing->id,
            'onlinestore_id'  => $listing->user_id,

            // Recommended: mapping an explicit foreign key connection to the global table if your schema supports it
            // 'listing_id'   => $listing->id,
        ]);

        // Return the clean structural API signature back to your frontend template
        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => $review->id,
                'attributes' => [
                    'name'        => $review->name,
                    'rating'      => $review->rating,
                    'description' => $review->description,
                    'created_at'  => $review->created_at->toIso8601String(),
                ],
            ],
        ]);
    }


    public function getListingpic(Request $request, $category, $url)
    {
        // 🌍 Query the main listings table directly using eager-loading for the image relationship
        $listing = Listing::with('listingsimg') // Change to 'servicesimg' if your main model uses that name
            ->where('category', $category)
            ->where('url', $url)
            ->firstOrFail(); // Throws a 404 automatically if the listing doesn't exist

        // Extract the raw large image strings out of the collection
        $images = $listing->listingsimg->map(function ($image) {
            // Fall back to ->picture or ->picturesmall if picturesxlarge isn't populated on some models
            return $image->picturesxlarge ?? $image->picture;
        });

        return response()->json([
            'images' => $images,
        ]);
    }




    public function addToHelpful(Request $request, $category, $url, $reviewId)
    {
        // Find the review directly or return a clean 404 response naturally
        $review = Review::findOrFail($reviewId);

        $review->increment('like'); // Atomic database execution (safer against race conditions)

        return response()->json([
            'success' => true,
            'likes'   => (int) $review->like
        ]);
    }




    public function createReviewReply(Request $request, $category, $url, $reviewId)
    {
        // Ensure the parent review exists before running any code
        $review = Review::findOrFail($reviewId);
        $user = Auth::user();

        // Validate incoming data strings
        $validatedData = $request->validate([
            'message' => 'required|string|max:255',
        ]);

        // Create the persistent reply entity linked to the target review
        $reviewReply = Reviewreply::create([
            'message'   => $validatedData['message'],
            'picture'   => $user->profile_image,
            'name'      => $user->name,
            'email'     => $user->email,
            'review_id' => $review->id,
            'user_id'   => $user->id,
        ]);

        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => $reviewReply->id,
                'attributes' => [
                    'name'       => $user->name, // Displays the replier's name on the frontend layout
                    'message'    => $reviewReply->message,
                    'picture'    => $reviewReply->picture,
                    'created_at' => $reviewReply->created_at->toIso8601String(),
                ],
            ],
        ]);
    }





}

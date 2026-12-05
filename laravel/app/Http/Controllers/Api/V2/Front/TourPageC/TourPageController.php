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





class TourPageController extends JsonApiController
{


    public function getTour(Request $request, $url)
    {



        $authuser = Auth::user();
        $favoriteIds = [];

        // Clean O(1) database search extraction
        if ($authuser) {
            $favoriteIds = Favorite::where('user_id', $authuser->id)
                ->pluck('listing_id')
                ->map(fn($id) => (int)$id)
                ->toArray();
        }

        // 🌍 Fetch the main activity listing using eager loading optimization
        $listing = \App\Models\Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)->with([
            'user.onlinestore',
            'reservation',
            'review.reviewreply',
            'listingsimg',
            'listable'
        ])
        ->where('category', 'tours')
        ->where('url', $url)
        ->firstOrFail(); // Throws 404 naturally if bad URL path requested

        // No booked dates: several customers can book the same date (see BookingKind::onSite). It also
        // sent every booking, cancelled ones included, which greyed out dates that were free.
        $reservations = collect();
        $reviewslistings = $listing->review()->orderBy('created_at')->get();

        $user = $listing->user;
        $userStore = $user ? $user->onlinestore : null;

        // Calculate total reviews and average rating
        $totalReviews = $reviewslistings->count();
        $averageRating = $totalReviews > 0 ? $reviewslistings->avg('rating') : 0;





            $listingsData = [


                // Security: this was the whole record ($listing), which put the owner's private data (CIN /
                // passport, patente, email, phone...) on a public page. A plain type name is enough.
                'type' => 'tours',
                'id' => $listing->id,
                'attributes' => [



                        'title' => $listing->title,
                        // false when the seller paused the listing: the page says it's unavailable, no booking form
                        'bookable' => $listing->isPubliclyVisible(),
                        'description' => $listing->description,
                        'address' => $listing->address,
                        'city' => $listing->city,
                        'per' => $listing->per ?? 'day',
                        'currency' => $listing->currency ?? 'MAD',
                        'phone' => $listing->phone,
                        'price' => $listing->price,
                        'startdate' => $listing->startdate,
                        'enddate' => $listing->enddate,
                        'picture' => $listing->picture,
                        'id' => $listing->id,
                        'is_favorited' => in_array($listing->id, $favoriteIds),
                        // travellers who saved it (App\Support\Popularity): "Saved by N travellers"
                        'saves' => \App\Support\Popularity::savesFor($listing->id),
                        'meta_description'    => $listing->meta_description,


                        // QA fields
                        'questiona'   => $listing->questiona,
                        'answera'     => $listing->answera,
                        'questionb'   => $listing->questionb,
                        'answerb'     => $listing->answerb,
                        'questionc'   => $listing->questionc,
                        'answerc'     => $listing->answerc,

                        // Policy fields
                        'policiea'    => $listing->policiea,
                        'policieb'    => $listing->policieb,
                        'policiec'    => $listing->policiec,
                        'policied'    => $listing->policied,



                        'category' => "tours",
                        'type' => $listing->type,
                        'country' => $listing->country,
                        'zip' => $listing->zip,
                        // Stored address, not the requested one (the lookup ignores case, so "First-Store"
                        // came back as the url and the page used it as its canonical)
                        'url' => $listing->url ?? $url,
                        'created_at' => $listing->created_at,








                    'specifications' => [

                                        'type' => $listing->listable?->type,
                                        'duration' => $listing->listable?->duration,
                                        'pickup' => $listing->listable?->pickup,
                                        'max_persons' => $listing->listable?->max_persons,

                                        'includes' => $listing->listable?->includes,
                                        'not_included' => $listing->listable?->not_included,

                                        'bring' => $listing->listable?->bring,
                                        'accessibility' => $listing->listable?->accessibility,
                                        'language' => $listing->listable?->language,

                                        'cancellation' => $listing->listable?->cancellation,
                                        'insurance' => $listing->listable?->insurance,

                                        'more_details' => $listing->listable?->more_details,

                    ],

                    'expect' => [


                         // Itinerary fields
                        'detaila'       => $listing->listable?->detaila,
                        'answerdetaila' => $listing->listable?->answerdetaila,

                        'detailb'       => $listing->listable?->detailb,
                        'answerdetailb' => $listing->listable?->answerdetailb,

                        'detailc'       => $listing->listable?->detailc,
                        'answerdetailc' => $listing->listable?->answerdetailc,

                        'detaild'       => $listing->listable?->detaild,
                        'answerdetaild' => $listing->listable?->answerdetaild,

                        'detaile'       => $listing->listable?->detaile,
                        'answerdetaile' => $listing->listable?->answerdetaile,

                        'detailf'       => $listing->listable?->detailf,
                        'answerdetailf' => $listing->listable?->answerdetailf,

                        'detailg'       => $listing->listable?->detailg,
                        'answerdetailg' => $listing->listable?->answerdetailg,



                    ],




                'reservations' => $reservations->map(function ($reservation) {
                    return [
                        'start' => $reservation->reservationstart,
                        'end' => $reservation->reservationsend,
                    ];
                }),

                'reviewslistings' => $reviewslistings->map(function ($review) {
                    return [
                        'id' => $review->id,
                        'name' => $review->name,
                        'rating' => $review->rating,
                        'message' => $review->description,
                        'helpful' => $review->like,
                        'created_at' => $review->created_at->toIso8601String(),

                        'replies' => $review->reviewreply->map(function ($reply) use ($review) {
                            return [
                                'id' => $reply->id,
                                'name' => \App\Support\ReplyAuthor::name($reply, $review), // the company's name for its own replies
                                'picture' => \App\Support\ReplyAuthor::picture($reply, $review),
                                'message' => $reply->message,
                                'created_at' => $reply->created_at->toIso8601String(),
                            ];
                        }),
                    ];
                }),

                // 📸 Polymorphic image collection from listing media relationship mapping
                'images' => $listing->listingsimg->map(function ($image) {
                    return [
                        'picture' => $image->picture,
                        'alttext' => $image->alttext,
                    ];
                }),

                'seller' => [
                    'name' => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                    'id' => $user->id ?? null,
                    'profile_image' => $userStore ? $userStore->profile_picture : ($user->profile_image ?? null),
                    'created_at' => $user ? $user->created_at->toIso8601String() : null,
                    'url' => $userStore ? $userStore->url : null,
                    'verified' => \App\Support\StoreVerification::isVerified($userStore), // "Verified company" badge
                ],

                'total_reviews' => $totalReviews,
                'average_rating' => round($averageRating, 1),

                // 🗂️ Fetch recent tours to display inside recommendation sidebars
                'recentlistings' => Listing::with(['user.onlinestore', 'listingsimg'])
                    ->where('category', 'tours')
                    ->orderBy('created_at', 'desc')
                    ->take(20)
                    ->get()
                    ->map(function ($recentlisting) use ($favoriteIds) {
                        $recentUser = $recentlisting->user;
                        $recentStore = $recentUser ? $recentUser->onlinestore : null;

                        return [
                            'attributes' => [
                                'title' => $recentlisting->title,
                                'price' => $recentlisting->price,
                                'city' => $recentlisting->city,
                                'per' => $recentlisting->per ?? 'day',
                                'currency' => $recentlisting->currency ?? 'MAD',
                                'id' => $recentlisting->id,
                                'category' => 'tours',
                                'url' => $recentlisting->url,
                                'created_at' => $recentlisting->created_at->toIso8601String(),
                                'picture' => $recentlisting->picture,
                                'phone' => $recentlisting->phone,
                                'type' => $recentlisting->type,
                                'is_favorited' => in_array($recentlisting->id, $favoriteIds),

                                'images' => $recentlisting->listingsimg->map(function ($image) {
                                    return [
                                        'picturesmall' => $image->picturesmall,
                                        'alttext' => $image->alttext,
                                    ];
                                }),

                                'seller' => [
                                    'name' => $recentStore ? $recentStore->name : ($recentUser->name ?? 'Partner Rents'),
                                    'verified'      => \App\Support\StoreVerification::isVerified($recentStore), // badge on the listing card
                                    'id' => $recentUser->id ?? null,
                                    'profile_image' => $recentStore ? $recentStore->profile_picture : ($recentUser->profile_image ?? null),
                                    'created_at' => $recentUser ? $recentUser->created_at->toIso8601String() : null,
                                ],
                            ],
                        ];
                    }),
            ],
        ];

        $responseData = [
            'data' => $listingsData,
        ];




                        // Return the JSON response
                        return response()->json($responseData);





    }


    public function getTourpic(Request $request, $url)
    {


        // 🌍 Pointed directly to your centralized schema
        $listingCategory = \App\Models\Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)->with('listingsimg')
            ->where('category', 'tours')
            ->where('url', $url)
            ->first();

        if ($listingCategory) {
            $images = $listingCategory->listingsimg->map(function ($image) {
                return $image->picturesxlarge;
            });

            return response()->json([
                'images' => $images,
            ]);
        }

        return response()->json(['message' => 'Invalid category or no listing found'], 404);




    }
}

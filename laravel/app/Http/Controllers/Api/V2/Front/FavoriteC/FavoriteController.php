<?php

namespace App\Http\Controllers\Api\V2\Front\FavoriteC;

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

use App\Models\Reservation;


use App\Models\Onlinestore;
use App\Models\Favoritestore;



use App\Models\Review;

use App\Models\Reviewreply;

use App\Models\Favorite;

use App\Models\Listing;

use App\Models\Listingsimg;

use App\Models\User;









class FavoriteController extends JsonApiController
{



     public function getFavorites(JsonApiRoute $route, Store $store)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['data' => [], 'favorites' => []]);
        }

        // 1. Eager load using your exact model relationship names: 'listing.listingsimg' and 'listing.user'
        $favorites = Favorite::with(['listing.listingsimg', 'listing.user'])
            ->where('user_id', $authuser->id)
            ->get();

        // 2. Map flat IDs for swift frontend matching
        $favoriteIds = $favorites->pluck('listing_id')->toArray();

        // 3. Transform the unified collections payload structure
        $favoritelistingsData = $favorites->map(function ($favorite) {
            $listing = $favorite->listing;

            // Skip seamlessly if a listing has been purged or deleted from rents.ma
            if (!$listing) {
                return null;
            }

            $seller = $listing->user; // Uses your public function user() relation context

            return [
                'type' => 'favorites',
                'id' => $listing->id,
                'attributes' => [
                    'title'         => $listing->title,
                    'price'         => $listing->price,
                    'city'          => $listing->city,
                    'id'            => $listing->id,
                    'category'      => $listing->category,
                    'url'           => $listing->url,
                    'created_at'    => $listing->created_at->toIso8601String(),
                    'per'           => $listing->per ?? 'day',
                    'phone'         => $listing->phone ?? '',
                    'averageRating' => $listing->averageRating ?? 5.0,
                    'is_favorited'  => true,

                    // Maps cleanly using your public function listingsimg() HasMany relationship
                    'images' => $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall,
                            'alttext'      => $image->alttext,
                        ];
                    }),

                    'seller' => [
                        'id'            => $seller?->id,
                        'name'          => $seller?->name ?? 'User',
                        'profile_image' => $seller?->profile_image,
                        'created_at'    => $seller?->created_at?->toIso8601String(),
                    ],
                ],
            ];
        })->filter()->values();

        return response()->json([
            'data'      => $favoritelistingsData,
            'favorites' => $favoriteIds,
        ]);
    }



    public function createFavorite($category, $id)
    {
        $authuser = Auth::user();

        // 1. Look for an existing favorite matching your new unified unique constraint
        $existingFavorite = Favorite::where('user_id', $authuser->id)
            ->where('listing_id', $id)
            ->first();

        if ($existingFavorite) {
            $existingFavorite->delete();
            return response()->json(['favorite' => false]);
        }

        // 2. Fetch the single source of truth directly from the centralized listings table
        $listing = Listing::find($id);

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // 3. Create the simplified relation record matching your updated database schema structure
        Favorite::create([
            'user_id'    => $authuser->id,
            'seller_id'  => $listing->user_id, // Safely captures the merchant owner
            'listing_id' => $listing->id,       // Unified foreign key constraint
            'status'     => 'active',
        ]);

        return response()->json(['favorite' => true]);
    }



    public function getFavoritestore(JsonApiRoute $route, Store $store)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['data' => [], 'favorites' => []]);
        }

        // 1. Eager load the underlying online store data matching rents.ma architectural standards
        $favorites = Favoritestore::with(['onlinestore'])
            ->where('user_id', $authuser->id)
            ->get();

        // 2. Map clean target store identity IDs array for frontend matching hooks
        $favoriteIds = $favorites->pluck('onlinestore_id')->filter()->values()->toArray();

        // 3. Construct payload using relational fields instead of duplicating table rows
        $favoritelistingsData = $favorites->map(function ($favorite) {
            $onlineStore = $favorite->onlinestore;

            // Safe fallback loop step if store doesn't exist anymore
            if (!$onlineStore) {
                return null;
            }

            return [
                'type' => 'favorites',
                'id' => $onlineStore->id,
                'attributes' => [
                    'id'              => $onlineStore->id,
                    'name'            => $onlineStore->name,
                    'city'            => $onlineStore->city,
                    'profile'         => $onlineStore->profile_picture,
                    'picture'         => $onlineStore->picture,
                    'url'             => $onlineStore->url,
                    'created_at'      => $onlineStore->created_at->toIso8601String(),
                    'is_favorited'    => true,
                ],
            ];
        })->filter()->values();

        return response()->json([
            'data'      => $favoritelistingsData,
            'favorites' => $favoriteIds,
        ]);
    }

    public function createFavoriteStore($id)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Check relationship table using core relational ID mapping constraints
        $existingFavorite = Favoritestore::where('user_id', $authuser->id)
            ->where('onlinestore_id', $id)
            ->first();

        if ($existingFavorite) {
            $existingFavorite->delete();
            return response()->json(['favorite' => false]);
        }

        $onlineStore = Onlinestore::find($id);

        if (!$onlineStore) {
            return response()->json(['message' => 'Store not found'], 404);
        }

        // Save simple relation nodes cleanly
        Favoritestore::create([
            'user_id'         => $authuser->id,
            'seller_id'       => $onlineStore->user_id,
            'onlinestore_id'  => $onlineStore->id,
            'status'          => 'active',
        ]);

        return response()->json(['favorite' => true]);
    }

}

<?php

namespace App\Http\Controllers\Api\V2\Front\FavoriteC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Favorite;
use App\Models\Favoritestore;
use App\Models\Listing;
use App\Models\Onlinestore;

class FavoriteController extends Controller
{
    /**
     * Retrieve authenticated user's favorite listings payload.
     */
    public function getFavorites(Request $request)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['data' => [], 'favorites' => []]);
        }

        // Eager load listings, images, and merchant relations
        $favorites = Favorite::with(['listing.listingsimg', 'listing.user', 'listing.review'])
            ->where('user_id', $authuser->id)
            ->get();


        $favoritelistingsData = $favorites->map(function ($favorite) {
            $listing = $favorite->listing;

            if (!$listing) {
                return null;
            }

            $seller = $listing->user;

            return [
                'type' => 'favorites',
                'id' => (string) $listing->id,
                'attributes' => [
                    'id'            => $listing->id,
                    'title'         => $listing->title,
                    'price'         => (float) $listing->price,
                    'currency'      => $listing->currency ?? 'DH',
                    'city'          => $listing->city,
                    'category'      => $listing->category,
                    'url'           => $listing->url,
                    'per'           => $listing->per ?? 'day',
                    'phone'         => $listing->phone ?? '',
                    // real average of the published reviews; 0 = no reviews yet (it showed a made-up 5.0)
                    'averageRating' => $listing->review->count() > 0 ? round((float) $listing->review->avg('rating'), 1) : 0,
                    'totalReviews'  => $listing->review->count(),
                    'is_favorited'  => true,
                    'created_at'    => $listing->created_at ? $listing->created_at->toIso8601String() : null,

                    'images' => $listing->listingsimg->map(function ($image) {
                        return [
                            'picturesmall' => $image->picturesmall ?? $image->picture,
                            'alttext'      => $image->alttext ?? null,
                        ];
                    }),

                    'seller' => [
                        'id'            => $seller ? (string) $seller->id : null,
                        'name'          => $seller?->name ?? 'Merchant',
                        'profile_image' => $seller?->profile_image ?? $seller?->picture,
                        'created_at'    => $seller?->created_at ? $seller->created_at->toIso8601String() : null,
                    ],
                ],
            ];
        })->filter()->values();
        // Only listings that are online (the route's public.listings scope leaves the others out)
        $favoriteIds = $favoritelistingsData->pluck('attributes.id')->all();

        return response()->json([
            'data'      => $favoritelistingsData,
            'favorites' => $favoriteIds,
        ]);
    }

    /**
     * Toggle a listing favorite state for the authenticated customer.
     */
    public function createFavorite($category, $id)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        // Look for existing favorite record using user_id + listing_id unique constraint
        $existingFavorite = Favorite::where('user_id', $authuser->id)
            ->where('listing_id', $id)
            ->first();

        if ($existingFavorite) {
            $existingFavorite->delete();
            return response()->json(['favorite' => false]);
        }

        // Resolve parent listing record
        $listing = Listing::find($id);

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // Persist favorite record with multi-tenant seller_id boundary
        Favorite::create([
            'user_id'      => $authuser->id,
            'seller_id'    => $listing->user_id, // Owning vendor ID
            'listing_id'   => $listing->id,
            'status'       => 'active',
            'admin_status' => 'pending',
        ]);

        return response()->json(['favorite' => true]);
    }

    /**
     * Retrieve authenticated user's favorite online store storefronts.
     */
    public function getFavoritestore(Request $request)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['data' => [], 'favorites' => []]);
        }

        $favorites = Favoritestore::with(['onlinestore'])
            ->where('user_id', $authuser->id)
            ->get();


        $favoritelistingsData = $favorites->map(function ($favorite) {
            $onlineStore = $favorite->onlinestore;

            if (!$onlineStore) {
                return null;
            }

            return [
                'type' => 'favorites',
                'id' => (string) $onlineStore->id,
                'attributes' => [
                    'id'           => $onlineStore->id,
                    'name'         => $onlineStore->name,
                    'city'         => $onlineStore->city,
                    'profile'      => $onlineStore->profile_picture,
                    'picture'      => $onlineStore->picture,
                    'url'          => $onlineStore->url,
                    'is_favorited' => true,
                    'created_at'   => $onlineStore->created_at ? $onlineStore->created_at->toIso8601String() : null,
                ],
            ];
        })->filter()->values();
        // Only stores that are online (the route's public.listings scope: approved, subscription live)
        $favoriteIds = $favoritelistingsData->pluck('attributes.id')->all();

        return response()->json([
            'data'      => $favoritelistingsData,
            'favorites' => $favoriteIds,
        ]);
    }

    /**
     * Toggle a store favorite state for the authenticated user.
     */
    public function createFavoriteStore($id)
    {
        $authuser = Auth::user();

        if (!$authuser) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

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

        Favoritestore::create([
            'user_id'        => $authuser->id,
            'seller_id'      => $onlineStore->user_id,
            'onlinestore_id' => $onlineStore->id,
            'status'         => 'active',
        ]);

        return response()->json(['favorite' => true]);
    }
}

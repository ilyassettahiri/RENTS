<?php

namespace App\Http\Controllers\Api\V2\Admin\DiscountC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Listing;
use App\Models\Collection;
use App\Models\Discount;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DiscountController extends JsonApiController
{
    /**
     * Display a listing of discounts for the authenticated seller.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $discounts = Discount::where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $discounts->map(function ($discount) use ($user) {
                return [
                    'type' => 'discounts',
                    'id' => (string) $discount->id,
                    'attributes' => [
                        'id' => $discount->id,
                        'code' => $discount->code,
                        'type' => $discount->type,
                        'discountvalue' => $discount->discountvalue,
                        'purchaseamount' => $discount->purchaseamount,
                        'applies_to' => $discount->applies_to,
                        'requirements' => $discount->requirements,
                        'status' => $discount->status,
                        'admin_status' => $discount->admin_status,
                        'created_at' => $discount->created_at,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $user->id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    /**
     * Store a newly created discount in storage.
     */
    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $validatedData = $request->validate([
            'data.attributes.code' => 'required|string|max:50',
            'data.attributes.type' => 'nullable|in:percentage,fixed',
            'data.attributes.discountvalue' => 'required|numeric|min:0',
            'data.attributes.applies_to' => 'nullable|string',
            'data.attributes.requirements' => 'nullable|string',
            'data.attributes.collections_id' => 'nullable|array',
            'data.attributes.collections_id.*' => 'integer|exists:collections,id',
            'data.attributes.listings_id' => 'nullable|array',
            'data.attributes.listings_id.*' => 'integer|exists:listings,id',
            'data.attributes.purchaseamount' => 'nullable|numeric|min:0',
        ]);

        $attributes = $validatedData['data']['attributes'];

        // Instantiate and stamp tenant keys
        $discount = new Discount();
        $discount->user_id = $user->id;
        $discount->seller_id = $user->id; // Multi-tenant isolation key
        $discount->code = strtoupper($attributes['code']);
        $discount->type = $attributes['type'] ?? 'percentage';
        $discount->discountvalue = $attributes['discountvalue'];
        $discount->applies_to = $attributes['applies_to'] ?? null;
        $discount->requirements = $attributes['requirements'] ?? null;
        $discount->purchaseamount = $attributes['purchaseamount'] ?? null;
        $discount->status = 'active';
        $discount->save();

        // Scope collection updates to the authenticated seller
        if (!empty($attributes['collections_id'])) {
            Collection::whereIn('id', $attributes['collections_id'])
                ->where('user_id', $user->id)
                ->update(['discount_id' => $discount->id]);
        }

        // Scope listing updates to the authenticated seller
        if (!empty($attributes['listings_id'])) {
            Listing::whereIn('id', $attributes['listings_id'])
                ->where('user_id', $user->id)
                ->update(['discount_id' => $discount->id]);
        }

        return response()->json([
            'data' => [
                'type' => 'discounts',
                'id' => (string) $discount->id,
                'attributes' => [
                    'code' => $discount->code,
                    'type' => $discount->type,
                    'discountvalue' => $discount->discountvalue,
                    'applies_to' => $discount->applies_to,
                    'requirements' => $discount->requirements,
                    'purchaseamount' => $discount->purchaseamount,
                    'status' => $discount->status,
                    'created_at' => $discount->created_at,
                    'updated_at' => $discount->updated_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                ],
            ]
        ], 201);
    }

    /**
     * Display the specified discount along with associated listings and collections.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // Enforce seller isolation
        $discount = Discount::where('seller_id', $user->id)->findOrFail($route->resourceId());

        // Fetch related models owned by the seller
        $listings = Listing::where('discount_id', $discount->id)
            ->where('user_id', $user->id)
            ->get();

        $collections = Collection::where('discount_id', $discount->id)
            ->where('user_id', $user->id)
            ->get();

        return response()->json([
            'data' => [
                'type' => 'discounts',
                'id' => (string) $discount->id,
                'attributes' => [
                    'id' => $discount->id,
                    'code' => $discount->code,
                    'type' => $discount->type,
                    'discountvalue' => $discount->discountvalue,
                    'purchaseamount' => $discount->purchaseamount,
                    'applies_to' => $discount->applies_to,
                    'requirements' => $discount->requirements,
                    'status' => $discount->status,
                    'listings' => $listings->map(function ($listing) {
                        return [
                            'id' => $listing->id,
                            'title' => $listing->title,
                            'category' => $listing->category,
                            'url' => $listing->url,
                            'price' => $listing->price,
                            'status' => $listing->status,
                            'picture' => $listing->picture,
                            'user_id' => $listing->user_id,
                            'created_at' => $listing->created_at,
                        ];
                    }),
                    'collections' => $collections->map(function ($collection) {
                        return [
                            'id' => $collection->id,
                            'name' => $collection->name,
                            'picture' => $collection->picture,
                            'description' => $collection->description,
                            'created_at' => $collection->created_at,
                        ];
                    }),
                    'created_at' => $discount->created_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                ],
            ]
        ]);
    }

    /**
     * Update specified discount fields.
     */
    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $validatedData = $request->validate([
            'data.attributes.code' => 'sometimes|required|string|max:50',
            'data.attributes.type' => 'nullable|in:percentage,fixed',
            'data.attributes.discountvalue' => 'sometimes|required|numeric|min:0',
            'data.attributes.purchaseamount' => 'nullable|numeric|min:0',
            'data.attributes.status' => 'nullable|in:active,inactive,draft,expired,archived',
            // What the code works on, as on creation (the edit page saved through "create", so each
            // edit made a second code with the same name and the original stayed unchanged)
            'data.attributes.applies_to' => 'sometimes|nullable|in:product,collection',
            'data.attributes.requirements' => 'sometimes|nullable|string|max:50',
            'data.attributes.collections_id' => 'sometimes|nullable|array',
            'data.attributes.collections_id.*' => 'integer',
            'data.attributes.listings_id' => 'sometimes|nullable|array',
            'data.attributes.listings_id.*' => 'integer',
        ]);

        $discount = Discount::where('seller_id', $user->id)->findOrFail($route->resourceId());
        $attrs = $validatedData['data']['attributes'] ?? [];
        if (array_key_exists('applies_to', $attrs)) {
            $discount->applies_to = $attrs['applies_to'];
        }
        if (array_key_exists('requirements', $attrs)) {
            $discount->requirements = $attrs['requirements'];
        }

        if (isset($validatedData['data']['attributes']['code'])) {
            $discount->code = strtoupper($validatedData['data']['attributes']['code']);
        }
        if (isset($validatedData['data']['attributes']['type'])) {
            $discount->type = $validatedData['data']['attributes']['type'];
        }
        if (isset($validatedData['data']['attributes']['discountvalue'])) {
            $discount->discountvalue = $validatedData['data']['attributes']['discountvalue'];
        }
        if (array_key_exists('purchaseamount', $validatedData['data']['attributes'])) {
            $discount->purchaseamount = $validatedData['data']['attributes']['purchaseamount'];
        }
        if (isset($validatedData['data']['attributes']['status'])) {
            $discount->status = $validatedData['data']['attributes']['status'];
        }

        $discount->save();

        // New targets replace the old ones (only the seller's own listings / collections)
        if (array_key_exists('listings_id', $attrs) || array_key_exists('collections_id', $attrs)) {
            $listingIds = $discount->applies_to === 'product' ? array_map('intval', $attrs['listings_id'] ?? []) : [];
            $collectionIds = $discount->applies_to === 'collection' ? array_map('intval', $attrs['collections_id'] ?? []) : [];
            Listing::where('user_id', $user->id)->where('discount_id', $discount->id)->whereNotIn('id', $listingIds ?: [0])->update(['discount_id' => null]);
            Collection::where('user_id', $user->id)->where('discount_id', $discount->id)->whereNotIn('id', $collectionIds ?: [0])->update(['discount_id' => null]);
            if ($listingIds) {
                Listing::where('user_id', $user->id)->whereIn('id', $listingIds)->update(['discount_id' => $discount->id]);
            }
            if ($collectionIds) {
                Collection::where('user_id', $user->id)->whereIn('id', $collectionIds)->update(['discount_id' => $discount->id]);
            }
        }

        return response()->json([
            'data' => [
                'type' => 'discounts',
                'id' => (string) $discount->id,
                'attributes' => [
                    'code' => $discount->code,
                    'type' => $discount->type,
                    'discountvalue' => $discount->discountvalue,
                    'purchaseamount' => $discount->purchaseamount,
                    'applies_to' => $discount->applies_to,
                    'requirements' => $discount->requirements,
                    'status' => $discount->status,
                    'updated_at' => $discount->updated_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                ],
            ]
        ], 200);
    }

    /**
     * Fetch seller's collections and listings for frontend creation modal forms.
     */
    // Listings and collections the seller can attach a discount to (Create Discount page).
    // This is a plain route, not a JSON:API one: it used to ask for JsonApiRoute and Store,
    // which only JSON:API routes can provide, so every call failed with a 500 error.
    public function getDiscountData(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $collections = Collection::where('user_id', $user->id)->get()->map(function ($collection) {
            return [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'created_at' => $collection->created_at,
                    'user_id' => $collection->user_id,
                ],
            ];
        });

        $listings = Listing::where('user_id', $user->id)->get()->map(function ($listing) {
            return [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'category' => $listing->category,
                    'picture' => $listing->picture,
                    'title' => $listing->title,
                    'price' => $listing->price,
                    'city' => $listing->city,
                    'url' => $listing->url,
                    'status' => $listing->status,
                    'user_id' => $listing->user_id,
                ],
            ];
        });

        return response()->json([
            'data' => [
                'collections' => $collections,
                'listings' => $listings,
            ]
        ]);
    }

    /**
     * Remove the specified discount and detach foreign keys.
     */
    // DELETE deletediscounts/{id} (dashboard "Delete" on the Discounts list). It used to
    // take JsonApiRoute/Store and had no route, so nothing called it.
    public function delete(Request $request, $id)
    {
        $user = $request->user();

        $discount = Discount::where('seller_id', $user->id)->find($id);

        if (!$discount) {
            return response()->json(['message' => 'Discount not found or access denied'], 404);
        }

        // Nullify references in listings & collections
        Listing::where('discount_id', $discount->id)->update(['discount_id' => null]);
        Collection::where('discount_id', $discount->id)->update(['discount_id' => null]);

        $discount->delete();

        return response()->json(['message' => 'Discount deleted successfully'], 200);
    }

    /**
     * Quick status toggles for the dashboard.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        $discount = Discount::where('seller_id', $user->id)->findOrFail($id);
        $status = $request->input('status');

        if (in_array($status, ['active', 'inactive', 'draft', 'expired', 'archived'])) {
            $discount->status = $status;
            $discount->save();
        }

        return response()->json([
            'data' => [
                'type' => 'discounts',
                'id' => (string) $discount->id,
                'attributes' => [
                    'status' => $discount->status,
                ],
            ],
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\V2\Admin\CollectionC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Collection;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailCollectionController extends JsonApiController
{
    /**
     * Display detailed attributes of collections for the authenticated seller's shop.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $collections = Collection::where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $collections->map(function ($collection) use ($user) {
                return [
                    'type' => 'collections',
                    'id' => (string) $collection->id,
                    'attributes' => [
                        'id' => $collection->id,
                        'name' => $collection->name,
                        'picture' => $collection->picture,
                        'description' => $collection->description,
                        'currency' => $collection->currency,
                        'secteur' => $collection->secteur,
                        'status' => $collection->status,
                        'admin_status' => $collection->admin_status,
                        'adults_count' => $collection->adults_count,
                        'children_count' => $collection->children_count,
                        'adults_price' => $collection->adults_price,
                        'children_price' => $collection->children_price,
                        'created_at' => $collection->created_at,
                        'updated_at' => $collection->updated_at,
                    ],
                    'relationships' => [
                        'seller' => [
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
     * Store a detailed collection record with isolation keys.
     */
    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $validated = $request->validate([
            'data.attributes.name' => 'required|string|max:255',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'nullable|string',
            'data.attributes.currency' => 'nullable|string|max:10',
            'data.attributes.secteur' => 'nullable|string',
        ]);

        $attributes = $validated['data']['attributes'];

        $collection = new Collection();
        $collection->user_id = $user->id;
        $collection->seller_id = $user->id; // Multi-tenant isolation key
        $collection->name = $attributes['name'];
        $collection->description = $attributes['description'];
        $collection->picture = $attributes['picture'] ?? null;
        $collection->currency = $attributes['currency'] ?? 'DH';
        $collection->secteur = $attributes['secteur'] ?? null;
        $collection->status = 'draft';
        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'id' => $collection->id,
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'currency' => $collection->currency,
                    'secteur' => $collection->secteur,
                    'status' => $collection->status,
                    'created_at' => $collection->created_at,
                ],
                'relationships' => [
                    'seller' => [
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
     * Display a specific detailed collection.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // Enforce seller boundary
        $collection = Collection::where('seller_id', $user->id)->findOrFail($route->resourceId());

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'id' => $collection->id,
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'currency' => $collection->currency,
                    'secteur' => $collection->secteur,
                    'status' => $collection->status,
                    'admin_status' => $collection->admin_status,
                    'adults_count' => $collection->adults_count,
                    'children_count' => $collection->children_count,
                    'adults_price' => $collection->adults_price,
                    'children_price' => $collection->children_price,
                    'created_at' => $collection->created_at,
                    'updated_at' => $collection->updated_at,
                ],
                'relationships' => [
                    'seller' => [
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
     * Update the detailed attributes of a collection.
     */
    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $validated = $request->validate([
            'data.attributes.name' => 'sometimes|required|string|max:255',
            'data.attributes.description' => 'sometimes|required|string',
            'data.attributes.picture' => 'nullable|string',
            'data.attributes.currency' => 'nullable|string|max:10',
            'data.attributes.secteur' => 'nullable|string',
        ]);

        $collection = Collection::where('seller_id', $user->id)->findOrFail($route->resourceId());

        $attributes = $validated['data']['attributes'] ?? [];

        if (array_key_exists('name', $attributes)) {
            $collection->name = $attributes['name'];
        }
        if (array_key_exists('description', $attributes)) {
            $collection->description = $attributes['description'];
        }
        if (array_key_exists('picture', $attributes)) {
            $collection->picture = $attributes['picture'];
        }
        if (array_key_exists('currency', $attributes)) {
            $collection->currency = $attributes['currency'];
        }
        if (array_key_exists('secteur', $attributes)) {
            $collection->secteur = $attributes['secteur'];
        }

        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'id' => $collection->id,
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'currency' => $collection->currency,
                    'secteur' => $collection->secteur,
                    'status' => $collection->status,
                    'updated_at' => $collection->updated_at,
                ],
                'relationships' => [
                    'seller' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                ],
            ]
        ], 200);
    }
}

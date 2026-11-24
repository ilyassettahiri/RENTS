<?php

namespace App\Http\Controllers\Api\V2\Front\CurrentlyHostingFrontC;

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



use App\Models\Customer;
use App\Models\Collection;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class CurrentlyHostingFrontController extends JsonApiController
{


public function index(JsonApiRoute $route, Store $store)
    {
        // ✅ Eager load the listing table to replace the removed cached attributes
        $customers = Customer::with('listing')->get();

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $customers->map(function ($customer) {
                $listing = $customer->listing;

                return [
                    'type' => 'customers',
                    'id' => $customer->id,
                    'attributes' => [
                        'name' => $customer->name,
                        'email' => $customer->email,
                        'status' => $customer->status,
                        'admin_status' => $customer->admin_status,
                        'id' => $customer->id,

                        'phone' => $customer->phone,
                        'zip' => $customer->zip,
                        'country' => $customer->country,
                        'address' => $customer->address,
                        'city' => $customer->city,
                        'user_id' => $customer->user_id,

                        'created_at' => $customer->created_at,
                        'updated_at' => $customer->updated_at,

                        // 🌍 Centralized dynamic data points
                        'category' => $listing->category ?? 'N/A',
                        'listings_thumb' => $listing->picture ?? null,
                        'listings_title' => $listing->title ?? 'N/A',
                        'listings_price' => $listing->price ?? 0,
                        'url' => $listing->url ?? '#',
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $customer->user_id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    public function show(JsonApiRoute $route, Store $store)
    {
        $customerId = $route->resourceId();

        // ✅ Lazy eager load the central listing record
        $customer = Customer::with('listing')->find($customerId);

        if (!$customer) {
            return response()->json(['error' => 'customer not found'], 404);
        }

        $listing = $customer->listing;

        return response()->json([
            'data' => [
                'id' => $customer->id,
                'type' => 'customer',
                'attributes' => [
                    'name' => $customer->name,
                    'email' => $customer->email,
                    'status' => $customer->status,
                    'admin_status' => $customer->admin_status,
                    'id' => $customer->id,

                    'phone' => $customer->phone,
                    'zip' => $customer->zip,
                    'country' => $customer->country,
                    'address' => $customer->address,
                    'city' => $customer->city,
                    'user_id' => $customer->user_id,

                    'created_at' => $customer->created_at,
                    'updated_at' => $customer->updated_at,

                    // 🌍 Centralized dynamic data points
                    'category' => $listing->category ?? 'N/A',
                    'listings_thumb' => $listing->picture ?? null,
                    'listings_title' => $listing->title ?? 'N/A',
                    'listings_price' => $listing->price ?? 0,
                    'url' => $listing->url ?? '#',
                ],
            ],
        ]);
    }

    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $picturerelativePath = null;

        if ($request->hasFile('data.attributes.picture')) {
            $picturefile = $request->file('data.attributes.picture');
            $picturePath = Storage::disk('public')->put('images', $picturefile);
            $picturerelativePath = '/' . $picturePath;
        }

        $name = $request->input('data.attributes.name');
        $description = $request->input('data.attributes.description');

        $collection = new Collection();
        $collection->description = $description;
        $collection->name = $name;
        $collection->picture = $picturerelativePath;
        $collection->user_id = $user->id;
        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'created_at' => $collection->created_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ]
        ], 201);
    }

    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $collection = Collection::findOrFail($route->resourceId());

        if ($request->hasFile('data.attributes.picture')) {
            if ($collection->picture) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $collection->picture));
            }
            $pictureFile = $request->file('data.attributes.picture');
            $picturePath = Storage::disk('public')->put('images', $pictureFile);
            $collection->picture = '/' . $picturePath;
        }

        $collection->name = $request->input('data.attributes.name');
        $collection->description = $request->input('data.attributes.description');
        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'created_at' => $collection->created_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ]
        ], 200);
    }



}

<?php

namespace App\Http\Controllers\Api\V2\Front\CancelledC;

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



use App\Models\Listing;

use App\Models\Onlinestore;












use App\Models\Surf  ;













use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;
















use App\Models\Service  ;


use App\Models\Article  ;

use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;







































use App\Models\Listingsimg;










































class CancelledController extends JsonApiController
{



    public function index(JsonApiRoute $route, Store $store)
    {


        // 1. Fetch all listings with valid URL and city
        $listings = Listing::query()
            ->whereNotNull('url')
            ->whereNotNull('city')
            ->select(['id', 'category', 'url', 'city', 'updated_at'])
            ->get()
            ->map(fn ($listing) => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'category' => $listing->category,
                    'url' => $listing->url,
                    'city' => $listing->city,
                    'updated_at' => $listing->updated_at?->toIso8601String(),
                ],
            ]);

        // 2. Fetch all stores with valid URL. listings_updated_at = newest update among the store's
        // listings: a store page changes when its listings do, and the sitemap only had the store
        // record's own date (Scooters Tamraght: July, while listings were added in October).
        $newestListingByStore = Listing::query()
            ->whereNotNull('onlinestore_id')
            ->groupBy('onlinestore_id')
            ->selectRaw('onlinestore_id, MAX(updated_at) as newest')
            ->pluck('newest', 'onlinestore_id');

        $stores = Onlinestore::query()
            ->whereNotNull('url')
            ->select(['id', 'url', 'updated_at'])
            ->get()
            ->map(fn ($store) => [
                'type' => 'stores',
                'id' => $store->id,
                'attributes' => [
                    'url' => $store->url,
                    'updated_at' => $store->updated_at?->toIso8601String(),
                    'listings_updated_at' => isset($newestListingByStore[$store->id])
                        ? \Illuminate\Support\Carbon::parse($newestListingByStore[$store->id])->toIso8601String()
                        : null,
                ],
            ]);

        // 3. Fetch all articles with valid URL
        $articles = Article::query()
            ->whereNotNull('url')
            ->select(['id', 'url', 'updated_at'])
            ->get()
            ->map(fn ($article) => [
                'type' => 'articles',
                'id' => $article->id,
                'attributes' => [
                    'url' => $article->url,
                    'updated_at' => $article->updated_at?->toIso8601String(),
                ],
            ]);

        return response()->json([
            'listings' => $listings,
            'stores'   => $stores,
            'articles' => $articles,
        ]);

    }





    public function show(JsonApiRoute $route, Store $store)
    {


         $listingId = $route->resourceId();



        $listing = Listing::find($listingId);


        if (!$listing) {
            return response()->json(['error' => 'listing not found'], 404);
        }







        return response()->json([
            'data' => [
                'id' => $listing->id,
                'type' => 'listing',
                'attributes' => [
                        'category' => $listing->category,
                        'url' => $listing->url,
                        'title' => $listing->title,
                        'city' => $listing->city,
                        'price' => $listing->price,
                        'status' => $listing->status,
                        'picture' => $listing->picture,
                        'id' => $listing->id,

                        'user_id' => $listing->user_id,
                        'created_at' => $listing->created_at,
                        'updated_at' => $listing->updated_at,
                    ],

            ],

        ]);





    }



    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:2048', // Validate images if present
        ]);

        // Initialize an array to hold the image paths
        $picturerelativePath = null;

                // Handle image uploads
                if ($request->hasFile('data.attributes.picture')) {
                    $picturefile = $request->file('data.attributes.picture');
                    $picturePath = Storage::disk('public')->put('images', $picturefile);
                    $picturerelativePath = '/' . $picturePath; // Prepend '/' to make it a relative path
                }


        $name = $request->input('data.attributes.name');
        $description = $request->input('data.attributes.description');



        $collection = new Collection();
        $collection->description = $description;
        $collection->name = $name;

        $collection->picture = $picturerelativePath;

        $collection->user_id = $user->id;
        $collection->save();





        // Return a JSON:API compliant response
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
        ], 201); // 201 Created status code
    }






    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:2048', // Validate images if present
        ]);

        $collection = Collection::findOrFail($route->resourceId());

        // Handle image uploads
        if ($request->hasFile('data.attributes.picture')) {
            // Delete the old picture if exists
            if ($collection->picture) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $collection->picture));
            }
            $pictureFile = $request->file('data.attributes.picture');
            $picturePath = Storage::disk('public')->put('images', $pictureFile);
            $collection->picture = '/' . $picturePath; // Prepend '/' to make it a relative path
        }

        $collection->name = $request->input('data.attributes.name');
        $collection->description = $request->input('data.attributes.description');
        $collection->save();

        // Return a JSON:API compliant response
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
        ], 200); // 200 OK status code
    }





}

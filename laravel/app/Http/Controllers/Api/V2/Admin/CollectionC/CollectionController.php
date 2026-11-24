<?php

namespace App\Http\Controllers\Api\V2\Admin\CollectionC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;

use App\Models\Listing;
use App\Models\Collection;

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class CollectionController extends JsonApiController
{
    /**
     * Display a listing of collections for the authenticated seller.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $collections = Collection::where('seller_id', $user->id)
            ->withCount('listing')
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
                        'status' => $collection->status,
                        'admin_status' => $collection->admin_status,
                        'secteur' => $collection->secteur,
                        'items' => $collection->listing_count,
                        'created_at' => $collection->created_at,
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
     * Helper to generate unique filenames for compressed image uploads.
     */
    protected function generateUniqueFileName($extension = 'webp')
    {
        $randomString = bin2hex(random_bytes(16));
        return str_shuffle($randomString) . '.' . $extension;
    }

    /**
     * Store a newly created collection in storage.
     */
    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');

        $request->validate([
            'data.attributes.name' => 'required|string|max:255',
            'data.attributes.description' => 'nullable|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:10240',
            'data.attributes.secteur' => 'nullable|string',
            'data.attributes.currency' => 'nullable|string|max:10',
        ]);

        $picturerelativePath = null;

        // Image Processing with Intervention Image v3
        if ($request->hasFile('data.attributes.picture')) {
            $manager = new ImageManager(new Driver());
            $file = $request->file('data.attributes.picture');

            $imagelarge = $manager->read($file->getRealPath());
            $imagelarge->scaleDown(width: 400);

            $fileNamelarge = $this->generateUniqueFileName('webp');
            $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 90));
            $encodedImagelarge->save($fileNamelarge);

            // Upload to DigitalOcean Spaces
            Storage::disk('spaces')->put(
                'storage/collectionimages/' . $fileNamelarge,
                file_get_contents($fileNamelarge),
                'public'
            );

            // Cleanup local temp file
            if (file_exists($fileNamelarge)) {
                unlink($fileNamelarge);
            }

            $picturerelativePath = $fileNamelarge;
        }

        $attributes = $request->input('data.attributes');

        $collection = new Collection();
        $collection->user_id = $user->id;
        $collection->seller_id = $user->id; // Multi-tenant isolation key
        $collection->name = $attributes['name'];
        $collection->description = $attributes['description'] ?? null;
        $collection->secteur = $attributes['secteur'] ?? null;
        $collection->currency = $attributes['currency'] ?? 'DH';
        $collection->onlinestore_id = 0;
        $collection->picture = $picturerelativePath;
        $collection->status = 'draft';
        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'status' => $collection->status,
                    'currency' => $collection->currency,
                    'created_at' => $collection->created_at,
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
     * Display the specified collection and its attached listings.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // Enforce seller boundary
        $collection = Collection::where('seller_id', $user->id)->findOrFail($route->resourceId());

        $listings = Listing::where('collection_id', $collection->id)
            ->where('user_id', $user->id)
            ->get();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'id' => $collection->id,
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'status' => $collection->status,
                    'admin_status' => $collection->admin_status,
                    'currency' => $collection->currency,
                    'secteur' => $collection->secteur,
                    'description' => $collection->description,
                    'created_at' => $collection->created_at,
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
                            'updated_at' => $listing->updated_at,
                        ];
                    }),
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
     * Update the specified collection.
     */
    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request');
        $id = $route->resourceId();

        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'picture' => 'nullable|string',
            'secteur' => 'nullable|string',
        ]);

        $collection = Collection::where('seller_id', $user->id)->findOrFail($id);

        $oldPicturePath = $collection->picture;
        $newPicture = $request->input('picture');

        // Delete old image from Spaces if image filename changed
        if ($oldPicturePath && $newPicture && $oldPicturePath !== $newPicture) {
            if (Storage::disk('spaces')->exists('storage/collectionimages/' . $oldPicturePath)) {
                Storage::disk('spaces')->delete('storage/collectionimages/' . $oldPicturePath);
            }
        }

        $collection->name = $request->input('name');
        $collection->description = $request->input('description');
        $collection->picture = $newPicture;

        if ($request->has('secteur')) {
            $collection->secteur = $request->input('secteur');
        }

        $collection->save();

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
                    'secteur' => $collection->secteur,
                    'created_at' => $collection->created_at,
                    'updated_at' => $collection->updated_at,
                ],
            ]
        ], 200);
    }

    /**
     * Delete a collection and remove its associated assets.
     */
    public function deleteCollection(Request $request, $id)
    {
        $user = Auth::user();

        $collection = Collection::where('seller_id', $user->id)->find($id);

        if (!$collection) {
            return response()->json(['message' => 'Collection not found or access denied'], 404);
        }

        // Clean up picture asset on Spaces
        if ($collection->picture && Storage::disk('spaces')->exists('storage/collectionimages/' . $collection->picture)) {
            Storage::disk('spaces')->delete('storage/collectionimages/' . $collection->picture);
        }

        // Detach collection references on listings
        Listing::where('collection_id', $collection->id)->update(['collection_id' => null]);

        $collection->delete();

        return response()->json(['message' => 'Collection deleted successfully'], 200);
    }

    /**
     * Update collection active lifecycle status.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        $collection = Collection::where('seller_id', $user->id)->findOrFail($id);
        $status = $request->input('status');

        if (in_array($status, ['active', 'inactive', 'draft', 'archived', 'hidden'])) {
            $collection->status = $status;
            $collection->save();
        }

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => (string) $collection->id,
                'attributes' => [
                    'status' => $collection->status,
                ],
            ],
        ]);
    }
}

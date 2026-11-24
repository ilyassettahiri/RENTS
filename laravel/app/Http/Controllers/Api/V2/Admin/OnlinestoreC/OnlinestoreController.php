<?php

namespace App\Http\Controllers\Api\V2\Admin\OnlinestoreC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Onlinestore;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;
use Illuminate\Support\Facades\DB;

use Illuminate\Support\Facades\Log;

use Illuminate\Support\Str;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Intervention\Image\Encoders\AutoEncoder;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\Encoders\GifEncoder;


use App\Models\Listing;
use App\Models\User;



class OnlinestoreController extends JsonApiController
{
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $onlinestores = Onlinestore::where('user_id', $user->id)->get();

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $onlinestores->map(function ($onlinestore) use ($user) {
                return [
                    'type' => 'onlinestores',
                    'id' => $onlinestore->id,
                    'attributes' => [
                        'name' => $onlinestore->name,
                        'seo' => $onlinestore->meta_description,
                        'phone' => $onlinestore->phone,
                        'id' => $onlinestore->id,

                        'email' => $onlinestore->email,
                        'category' => $onlinestore->category,
                        'address' => $onlinestore->address,
                        'city' => $onlinestore->city,
                        'country' => $onlinestore->country,
                        'zip' => $onlinestore->zip,
                        'patente_number' => $onlinestore->patente_number,
                        'cin_passport' => $onlinestore->cin_passport,
                        'legal_document' => $onlinestore->legal_document,
                        'description' => $onlinestore->description,


                        'url' => $onlinestore->url,
                        'picture' => $onlinestore->picture,
                        'profile_picture' => $onlinestore->profile_picture,
                        'user_id' => $onlinestore->user_id,
                        'created_at' => $onlinestore->created_at,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $user->id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }


    private function generateUrl($title)
    {
        // Convert to lowercase and preserve accented characters
        $title = mb_strtolower($title, 'UTF-8');

        // Replace special characters with hyphens, keep accented characters
        $title = preg_replace('/[^a-z0-9\p{L}\s-]/u', '-', $title);

        // Replace spaces with hyphens
        $title = preg_replace('/\s+/', '-', $title);

        // Replace multiple hyphens with a single hyphen
        $title = preg_replace('/-+/', '-', $title);

        // Trim leading or trailing hyphens
        $url = trim($title, '-');

        return $url;
    }





    function generateUniqueFileName($extension = 'webp')
    {
        $uniqueId = uniqid();
        return 'rents_ma-morocco-rental-marketplace_' . $uniqueId . '.' . $extension;
    }



    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.email' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:10240', // Validate images if present
            'data.attributes.profil_picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:10240', // Validate images if present

            'data.attributes.patente_number'  => 'nullable|string|max:255',
            'data.attributes.cin_passport'    => 'nullable|string|max:255',
            'data.attributes.legal_document'  => 'nullable|string|max:255',

        ]);


        $attrs = $request->input('data.attributes', []);

        // 2. Generate and verify unique store URL slug
        $url = $this->generateUrl($attrs['name']);
        if (Onlinestore::where('url', $url)->exists()) {
            return response()->json([
                'errors' => [
                    [
                        'status' => '409',
                        'title' => 'Conflict',
                        'detail' => 'Name already exists. Please choose a different name.',
                    ],
                ],
            ], 409);
        }




        // Initialize variables for image paths
        $picturerelativePath = null;
        $profil_picturerelativePath = null;




        $manager = new ImageManager(new Driver());

        if ($request->hasFile('data.attributes.picture')) {
            $file = $request->file('data.attributes.picture');


                try {


                    $imagelarge = $manager->read($file->getRealPath());



                    $imagelarge->scaleDown(width: 2000);




                    $fileNamelarge = $this->generateUniqueFileName('webp');



                    $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 90));




                    $encodedImagelarge->save($fileNamelarge);






                    $filePathlarge = Storage::disk('spaces')->put('storage/storelarge/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');




                    $relativePathlarge = '/storelarge/' . $fileNamelarge;
                    $picturerelativePath = $relativePathlarge;





                } catch (\Exception $e) {
                    Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                }

        }


        if ($request->hasFile('data.attributes.profil_picture')) {
            $file = $request->file('data.attributes.profil_picture');


                try {


                    $imagesmall = $manager->read($file->getRealPath());



                    $imagesmall->scaleDown(width: 100);




                    $fileNamesmall = $this->generateUniqueFileName('webp');



                    $encodedImagesmall = $imagesmall->encode(new WebpEncoder(quality: 90));




                    $encodedImagesmall->save($fileNamesmall);






                    $filePathsmall = Storage::disk('spaces')->put('storage/storesmall/' . $fileNamesmall, file_get_contents($fileNamesmall), 'public');




                    $relativePathsmall = '/storesmall/' . $fileNamesmall;
                    $profil_picturerelativePath = $relativePathsmall;





                } catch (\Exception $e) {
                    Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                }

        }





       /*if ($request->hasFile('data.attributes.picture')) {
            $picturefile = $request->file('data.attributes.picture');
            $picturePath = Storage::disk('public')->put('images', $picturefile, 'public');
            $picturerelativePath = '/' . str_replace('storage/', '', $picturePath); // Ensure the path is relative
        }

        if ($request->hasFile('data.attributes.profil_picture')) {
            $profil_picturefile = $request->file('data.attributes.profil_picture');
            $profil_picturePath = Storage::disk('public')->put('images', $profil_picturefile, 'public');
            $profil_picturerelativePath = '/' . str_replace('storage/', '', $profil_picturePath); // Ensure the path is relative
        }*/







        // 4. Create the store record
        $onlinestore = new Onlinestore();
        $onlinestore->name           = $attrs['name'];
        $onlinestore->meta_description = $attrs['seo'] ?? null;
        $onlinestore->phone = preg_replace('/[^\+0-9]/', '', $attrs['phone'] ?? '');
        $onlinestore->email          = $attrs['email'];
        $onlinestore->category           = $attrs['category'] ?? null;
        $onlinestore->description    = $attrs['description'];

        // Moroccan Legal Info (Strings / Numbers)
        $onlinestore->patente_number = $attrs['patente_number'] ?? null;
        $onlinestore->cin_passport   = $attrs['cin_passport'] ?? null;
        $onlinestore->legal_document = $attrs['legal_document'] ?? null; // Stores ICE number

        $onlinestore->picture        = $picturerelativePath;
        $onlinestore->profile_picture = $profil_picturerelativePath;
        $onlinestore->url            = $url;
        $onlinestore->address        = $attrs['address'] ?? null;
        $onlinestore->city           = isset($attrs['city']) ? strtolower($attrs['city']) : null;
        $onlinestore->country        = $attrs['country'] ?? null;
        $onlinestore->zip            = $attrs['zip'] ?? null;
        $onlinestore->user_id        = $user->id;
        // Phase 3A: a new company waits for approval (its listings stay off rents.ma until then).
        // A super-admin's own store is approved at once and never needs a subscription.
        if ($user->hasRole('super-admin')) {
            $onlinestore->admin_status = Onlinestore::APPROVED;
            $onlinestore->is_verified = true;
            $onlinestore->approved_at = now();
            $onlinestore->subscription_status = 'free';
        } else {
            $onlinestore->admin_status = Onlinestore::PENDING;
        }
        $onlinestore->save();

        if (!$onlinestore->isApproved()) {
            $this->notifyApplication($onlinestore, false);
        }


        // Update all listings of the user to have the onlinestore_id set to the newly created store's ID
        // (hidden listings too, so their old bookings and reviews stay with the right store)
        Listing::withTrashed()->where('user_id', $user->id)->update(['onlinestore_id' => $onlinestore->id]);

        // Bookings without a store (taken before the store existed, or whose store was deleted:
        // the database empties the field then) belong to this store.
        \App\Models\Reservation::where('seller_id', $user->id)
            ->where(fn ($q) => $q->whereNull('onlinestore_id')->orWhere('onlinestore_id', 0))
            ->update(['onlinestore_id' => $onlinestore->id]);


        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'onlinestores',
                'id' => $onlinestore->id,
                'attributes' => [
                    'name' => $onlinestore->name,
                    'user_id' => $onlinestore->user_id,
                    'created_at' => $onlinestore->created_at,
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
        $request = app('request');


        $id = $route->resourceId();


        $request->validate([
            'attributes.name' => 'required|string',
            'attributes.email' => 'required|string',
            'attributes.description' => 'required|string',
        ]);



        $onlinestore = Onlinestore::findOrFail($id);

        // Security: only the owner (or a super-admin) may edit this store. Before, any seller
        // could edit any store by ID.
        $authUser = Auth::user();
        if (!$authUser || ((int) $onlinestore->user_id !== (int) $authUser->id && !$authUser->hasRole('super-admin'))) {
            return response()->json(['message' => 'Forbidden'], 403);
        }




        $oldPicturePath = $onlinestore->picture;
        $oldProfilePicturePath = $onlinestore->profile_picture;



        $newPicture = $request->input('attributes.picture');
        $newProfilePicture = $request->input('attributes.profil_picture');

        if ($oldPicturePath && $newPicture && $oldPicturePath !== $newPicture) {
            if (Storage::disk('spaces')->exists('storage' . $oldPicturePath)) {
                Storage::disk('spaces')->delete('storage' . $oldPicturePath);
            }
        }

        if ($oldProfilePicturePath && $newProfilePicture && $oldProfilePicturePath !== $newProfilePicture) {
            if (Storage::disk('spaces')->exists('storage' . $oldProfilePicturePath)) {
                Storage::disk('spaces')->delete('storage' . $oldProfilePicturePath);
            }
        }


        $name = $request->input('attributes.name');
        $seo = $request->input('attributes.seo');

        $patenteNumber = $request->input('attributes.patente_number');
        $cinPassport = $request->input('attributes.cin_passport');
        $legalDocument = $request->input('attributes.legal_document');

        $description = $request->input('attributes.description');

        $phone = preg_replace('/[^\+0-9]/', '', $request->input('attributes.phone'));

        $email = $request->input('attributes.email');
        $category = $request->input('attributes.category');

        $address = $request->input('attributes.address');
        $city = strtolower($request->input('attributes.city'));

        $country = $request->input('attributes.country');
        $zip = $request->input('attributes.zip');
        $url = $this->generateUrl($name);


        if ($url !== $onlinestore->url) {

            $existingStore = Onlinestore::where('url', $url)->first();
            if ($existingStore) {
                return response()->json([
                    'errors' => [
                        [
                            'status' => '409',
                            'title' => 'Conflict',
                            'detail' => 'Name already exists. Please choose a different name.',
                        ],
                    ],
                ], 409); // 409 Conflict status code
            }
        }


        $picturerelativePath = $request->input('attributes.picture');
        $profil_picturerelativePath = $request->input('attributes.profil_picture');




        $onlinestore->name = $name;
        $onlinestore->meta_description = $seo;
        $onlinestore->phone = $phone;
        $onlinestore->email = $email;

        $onlinestore->category = $category;

        $onlinestore->patente_number = $patenteNumber;
        $onlinestore->cin_passport = $cinPassport;
        $onlinestore->legal_document = $legalDocument;

        $onlinestore->picture = $picturerelativePath;
        $onlinestore->profile_picture = $profil_picturerelativePath;
        $onlinestore->url = $url;
        $onlinestore->address = $address;
        $onlinestore->city = $city;
        $onlinestore->country = $country;
        $onlinestore->zip = $zip;
        $onlinestore->description = $description;
        // A rejected company that updates its details applies again.
        $resubmitted = $onlinestore->admin_status === Onlinestore::REJECTED;
        if ($resubmitted) {
            $onlinestore->admin_status = Onlinestore::PENDING;
        }
        $onlinestore->save();

        if ($resubmitted) {
            $this->notifyApplication($onlinestore, true);
        }



        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'onlinestores',
                'id' => $onlinestore->id,
                'attributes' => [
                    'name' => $onlinestore->name,

                    'created_at' => $onlinestore->created_at,
                ],

            ]
        ], 201); // 201 Created status code
    }




    public function updateStatus(Request $request, $id)
    {
        $reservation = Onlinestore::where('user_id', Auth::id())->findOrFail($id);
        $status = $request->input('status');
        if (in_array($status, ['active', 'pending'])) {
            $reservation->status = $status;
            $reservation->save();
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',

                'attributes' => [
                    'status' => $reservation->status,
                ],
            ],
        ]);
    }





    public function deleteStore(Request $request, $id)
    {
        $store = Onlinestore::find($id);

        if (!$store) {
            return response()->json(['message' => 'Store not found'], 404);
        }

        // Security: only the owner (or a super-admin) may delete this store. Before, any logged-in
        // account, including a newly registered customer, could do this for any ID.
        $authUser = $request->user();
        if (!$authUser || ((int) $store->user_id !== (int) $authUser->id && !$authUser->hasRole('super-admin'))) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        try {
            DB::transaction(function () use ($store) {
                // Unlink associated listings to prevent foreign key errors
                Listing::where('onlinestore_id', $store->id)->update(['onlinestore_id' => null]);


                /*if ($store->picture) {
                    $picturePath = ltrim($store->picture, '/');
                    if (Storage::disk('public')->exists($picturePath)) {
                        Storage::disk('public')->delete($picturePath);
                    }
                }

                if ($store->profile_picture) {
                    $profilePath = ltrim($store->profile_picture, '/');
                    if (Storage::disk('public')->exists($profilePath)) {
                        Storage::disk('public')->delete($profilePath);
                    }
                }*/




                    if ($store->picture) {
                        Storage::disk('spaces')->delete('storage/' . $store->picture);
                    }

                    if ($store->profile_picture) {
                        Storage::disk('spaces')->delete('storage/' . $store->profile_picture);
                    }



                $store->delete();
            });

            return response()->json(['message' => 'Store deleted successfully'], 200);

        } catch (\Exception $e) {
            Log::error('Store deletion failed: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to delete store',
                'error' => $e->getMessage()
            ], 500);
        }
    }







    /**
     * Phase 3A: tell the super-admins a store waits for review, and (first time) tell the company
     * its application was received. A mail problem never blocks saving the store.
     */
    private function notifyApplication(Onlinestore $store, bool $resubmitted): void
    {
        try {
            foreach (User::role('super-admin')->get() as $admin) {
                if ($admin->email) {
                    \Illuminate\Support\Facades\Mail::to($admin->email)->send(new \App\Mail\StoreReviewMail($store, 'admin_new', $admin, $resubmitted));
                }
            }
            $to = $store->email ?: optional($store->user)->email;
            if (!$resubmitted && $to) {
                \Illuminate\Support\Facades\Mail::to($to)->send(new \App\Mail\StoreReviewMail($store, 'received'));
            }
        } catch (\Throwable $e) {
            Log::warning('Store application mail failed', ['store' => $store->id, 'error' => $e->getMessage()]);
        }
    }
}

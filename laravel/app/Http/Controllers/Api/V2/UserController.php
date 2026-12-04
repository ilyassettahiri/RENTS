<?php

namespace App\Http\Controllers\Api\V2;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Responses\ErrorResponse;
use LaravelJsonApi\Core\Responses\DataResponse;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Discount;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

use App\Models\User;

use App\Models\Role;

use App\Models\Onlinestore;





class UserController extends JsonApiController
{
    /**
     * JSON:API hook before DELETE /users/{id}. Super-admins skip policies (Gate::before), so the
     * rule lives here: an account with bookings can't be deleted (the database refuses since phase 1,
     * which used to surface as a server error). Deactivate it instead.
     */
    public function deleting(User $user, $request)
    {
        // (and payments: their history is kept, the database refuses since phase 3B)
        if (\App\Models\Reservation::where('user_id', $user->id)->orWhere('seller_id', $user->id)->exists()
            || \App\Models\Payment::where('user_id', $user->id)->orWhere('seller_id', $user->id)->exists()) {
            return ErrorResponse::make(Error::fromArray([
                'status' => '409',
                'title' => 'Conflict',
                'detail' => "This account has bookings or payments and can't be deleted. Deactivate it instead.",
            ]));
        }
        return null;
    }




    public function index(JsonApiRoute $route, Store $store)
    {
        // Security: this returned every user's name, email and phone to any signed-in account,
        // including a newly registered guest. The list of all users is for super-admins only.
        $authUser = Auth::user();
        if (!$authUser || !$authUser->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $users = User::all();

        $usersData = $users->map(function ($user) {
            return [
                'id' => $user->id,
                'type' => 'users',
                'attributes' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'profile_image' => $user->profile_image,
                    'address' => $user->address,
                    'id' => $user->id,


                    'age' => $user->age,
                    'city' => $user->city,
                    'birthday' => $user->birthday,
                    'gender' => $user->gender,
                    'phone_number' => $user->phone_number,
                    'zip' => $user->zip,
                    'country' => $user->country,
                    'email_verified_at' => $user->email_verified_at,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                ],
                'relationships' => [
                    'roles' => [
                        'data' => $user->roles->map(function ($role) {
                            return [
                                'id' => $role->id,
                                'type' => 'roles',
                            ];
                        }),
                    ],
                ],
            ];
        });

        $rolesIncluded = $users->flatMap(function ($user) {
            return $user->roles->map(function ($role) {
                return [
                    'id' => $role->id,
                    'type' => 'roles',
                    'attributes' => [
                        'name' => $role->name,
                    ],
                ];
            });
        })->unique('id')->values();

        return response()->json([
            'data' => $usersData,
            'included' => $rolesIncluded,
        ]);





    }




    public function show(JsonApiRoute $route, Store $store)
    {

         // Get the user ID from the route parameters
         $userId = $route->parameter('user')->id;

        // Security: any signed-in account could read any user's email and phone by changing the
        // ID. Your own profile, or any profile for a super-admin.
        $authUser = Auth::user();
        if (!$authUser || ((int) $authUser->id !== (int) $userId && !$authUser->hasRole('super-admin'))) {
            return response()->json(['message' => 'Forbidden'], 403);
        }



        // Find the user by ID
        $user = User::find($userId);


        if (!$user) {
            return response()->json(['error' => 'User not found'], 404);
        }

            // Check if the user has an associated store
        $hasStore = $user->onlinestore()->exists();
        // Phase 3A: approval / subscription state of the account's store (store app banner)
        $ownStore = $hasStore ? $user->onlinestore()->first(['id', 'admin_status', 'approved_at', 'rejection_reason', 'subscription_status', 'subscription_ends_at']) : null;
        $paying = $ownStore && $ownStore->isApproved() && $ownStore->subscription_status !== \App\Models\Onlinestore::FREE;

        // Prepare the roles data for inclusion
        $rolesIncluded = $user->roles->map(function ($role) {
            return [
                'id' => $role->id,
                'type' => 'roles',
                'attributes' => [
                    'name' => $role->name,
                ],
            ];
        });



        return response()->json([
            'data' => [
                'id' => $user->id,
                'type' => 'users',
                'attributes' => [
                    'name' => $user->name,
                    'email' => $user->email,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'profile_image' => $user->profile_image,
                    'address' => $user->address,
                    'city' => $user->city,
                    'id' => $user->id,
                    'birthday' => $user->birthday,
                    'gender' => $user->gender,
                    'age' => $user->age,



                    'phone_number' => $user->phone_number,
                    'zip' => $user->zip,
                    'country' => $user->country,
                    'email_verified_at' => $user->email_verified_at,
                    'created_at' => $user->created_at,
                    'updated_at' => $user->updated_at,
                    'has_store' => $hasStore,
                    // store app: show the super-admin screens (store applications)
                    'is_super_admin' => $user->hasRole('super-admin'),
                    'store_status' => $ownStore?->admin_status,
                    'store_rejection_reason' => $ownStore?->rejection_reason,
                    'store_subscription_status' => $ownStore?->subscription_status,
                    'store_subscription_ends_at' => $ownStore?->subscription_ends_at?->toIso8601String(),
                    // Phase 3B: where the store is in its month, for the store app banner
                    'store_subscription_stage' => $paying ? $ownStore->subscriptionStage() : null,
                    'store_hidden_from' => $paying ? $ownStore->hiddenFrom()?->toIso8601String() : null,
                    'subscription_price' => $paying ? \App\Support\SubscriptionSettings::get()->price() : null,
                    'subscription_payment_instructions' => $paying ? \App\Support\SubscriptionSettings::get()->paymentInstructions($user->sellerLocale()) : null,
                    // Verified businesses only: incomplete | ready | submitted | changes_requested | verified (null: no store or free store)
                    // Partner terms: true while the current version still has to be accepted
                    'partner_terms_needed' => $ownStore && !\App\Support\StoreVerification::exempt($ownStore) && \App\Support\PartnerTerms::needsAcceptance($user),
                    'partner_terms_version' => \App\Support\PartnerTerms::version(),
                    'store_verification' => $ownStore && !\App\Support\StoreVerification::exempt($ownStore) ? \App\Support\StoreVerification::state($ownStore)['state'] : null,
                ],
                'relationships' => [
                    'roles' => [
                        'data' => $user->roles->map(function ($role) {
                            return [
                                'id' => $role->id,
                                'type' => 'roles',
                            ];
                        }),
                    ],
                ],
            ],
            'included' => $rolesIncluded,
        ]);





    }




    public function update( JsonApiRoute $route, Store $store)
    {
           $userId = $route->parameter('user')->id;

           // Security: any signed-in account could change any other account's email, name and phone
           // by putting its ID in the address (then reset the password to take the account over).
           // Your own profile only, or any profile for a super-admin. Same rule as show().
           $authUser = Auth::user();
           if (!$authUser || ((int) $authUser->id !== (int) $userId && !$authUser->hasRole('super-admin'))) {
               return response()->json(['message' => 'Forbidden'], 403);
           }

           $user = User::find($userId);

           if (!$user) {
               return response()->json(['error' => 'User not found'], 404);
           }

           $request = request();






        if ($request->has('newPassword') && $request->has('oldPassword')) {

            $data = $request->only(['oldPassword', 'newPassword', 'confirmNewPassword']);





            $validator = Validator::make($data, [
                'oldPassword' => 'required|string',
                'newPassword' => 'required|string|min:8',
                'confirmNewPassword' => 'required|same:newPassword',
            ]);

            if ($validator->fails()) {
                return response()->json(['errors' => $validator->errors()], 422);
            }

            if (!Hash::check($data['oldPassword'], $user->password)) {
                return response()->json(['error' => 'Old password does not match'], 400);
            }

            $user->password = $data['newPassword'];

            $user->save();

            return response()->json(['message' => 'Password updated successfully'], 200);
        } else {






           $data = [
               'first_name' => $request->input('firstName'),
               'last_name' => $request->input('lastName'),
               'email' => $request->input('emailAddress'),
               'phone_number' => $request->input('phoneNumber'),
               'birthday' => $request->input('birthday'),
               'gender' => $request->input('gender'),
               'address' => $request->input('streetAddress'),
               'city' => $request->input('city'),
               'zip' => $request->input('zipCode'),
               'country' => $request->input('country'),

           ];

           // Validate the request data
           $validator = Validator::make($data, [
               'first_name' => 'string|max:255',
               'last_name' => 'string|max:255',
               'email' => 'string|email|max:255|unique:users,email,' . $userId,
               'phone_number' => 'string|max:20',
               'birthday' => 'date|nullable',
               'gender' => 'string|max:10|nullable',
               'address' => 'string|max:255|nullable',
               'city' => 'string|max:255|nullable',
               'zip' => 'string|max:20|nullable',
               'country' => 'string|max:255|nullable',

           ]);

           if ($validator->fails()) {
               return response()->json(['errors' => $validator->errors()], 422);
           }

           // Update user details
           $user->first_name = $data['first_name'] ?? $user->first_name;
           $user->last_name = $data['last_name'] ?? $user->last_name;
           // The full name (reviews, some emails) stayed the old one when first/last name were edited.
           $fullName = trim(preg_replace('/\s+/', ' ', trim((string) $user->first_name) . ' ' . trim((string) $user->last_name)));
           if ($fullName !== '') {
               $user->name = mb_substr($fullName, 0, 255);
           }
           // A new address must be confirmed again: the account stayed "verified" with any address typed
           // here (a typo or someone else's), and no link went to it. Letter case alone is no change.
           $emailChanged = !empty($data['email']) && strcasecmp(trim($data['email']), trim((string) $user->email)) !== 0;
           $user->email = $data['email'] ?? $user->email;
           if ($emailChanged) {
               $user->email_verified_at = null;
           }
           $user->phone_number = $data['phone_number'] ?? $user->phone_number;

           // Convert the birthday to the correct format
           if (!empty($data['birthday'])) {
               $user->birthday = Carbon::parse($data['birthday'])->format('Y-m-d');
           }

           $user->gender = $data['gender'] ?? $user->gender;
           $user->address = $data['address'] ?? $user->address;
           $user->city = $data['city'] ?? $user->city;
           $user->zip = $data['zip'] ?? $user->zip;
           $user->country = $data['country'] ?? $user->country;



           $user->save();

           if ($emailChanged) {
               try {
                   $user->sendEmailVerificationNotification();
               } catch (\Throwable $e) {
                   // The details are saved; the "Resend" button on the verification page can send it again.
                   report($e);
               }
           }

           return response()->json(['data' => $user, 'email_changed' => $emailChanged], 200);


        }

    }



}

<?php

namespace App\Http\Controllers\Api\V2\Auth;

use Illuminate\Auth\Events\Registered;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V2\Auth\LoginRequest;
use App\Http\Requests\Api\V2\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class RegisterSellerController extends Controller
{
    /**
     * Handle the incoming request.
     *
     * @param \App\Http\Requests\Api\V2\Auth\RegisterRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function __invoke(RegisterRequest $request): JsonResponse
    {


        $cleanPhone = $request->filled('phone_number')
            ? preg_replace('/[^\+0-9]/', '', $request->phone_number)
            : null;

        $user = User::create([
            'first_name'    => $request->first_name,
            'last_name'     => $request->last_name,
            'name'          => $request->name,
            'email'         => $request->email,
            'phone_number'  => $cleanPhone,
            'gender'        => $request->gender,
            'age'           => $request->age,
            'address'       => $request->address,
            'city'          => $request->city,
            'zip'           => $request->zip,
            'country'       => $request->country,
            'nationality'   => 'Moroccan',
            // Language of the portal at sign-up: company emails follow it (they were always French)
            'locale'        => in_array($request->input('locale'), ['fr', 'en'], true) ? $request->input('locale') : null,
            'password'      => $request->password, // Managed via casts/mutators in the User Model
            'profile_image' => '/logo/seller-default.jpg', // Updated fallback asset for standard seller accounts
        ]);

        // Securely authorize as a platform merchant context
        $user->assignRole('seller');

        // Fire the Registered event to process confirmation emails or webhooks
        event(new Registered($user));

        // Create the LoginRequest context container payload
        $loginRequest = new LoginRequest($request->only(['email', 'password']));

        // Resolve LoginController to automatically hand over an authorized JWT session token
        return app(LoginController::class)($loginRequest);
    }
}

<?php

namespace App\Http\Controllers\Api\V2\Auth;

use Illuminate\Auth\Events\Registered;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V2\Auth\LoginRequest;
use App\Http\Requests\Api\V2\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse; // Switched to native JSON response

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
        $user = User::create([
            'name'          => $request->name,
            'address'       => $request->streetAddress,
            'phone_number'  => $request->phoneNumber,
            'city'          => $request->city,
            'zip'           => $request->zipCode,
            'country'       => $request->country,
            'email'         => $request->email,
            'password'      => $request->password, // Handled by casts/mutators in User Model
            'profile_image' => '/logo/admin.jpg',
        ]);

        $user->assignRole('seller');

        // Fire the Registered event to send the email verification notification
        event(new Registered($user));

        // Create the LoginRequest context container payload
        $loginRequest = new LoginRequest($request->only(['email', 'password']));

        // Resolve LoginController via the app container (returns standard JsonResponse)
        return app(LoginController::class)($loginRequest);
    }
}

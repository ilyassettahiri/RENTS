<?php

namespace App\Http\Controllers\Api\V2\Auth;

use Illuminate\Auth\Events\Registered;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V2\Auth\LoginRequest;
use App\Http\Requests\Api\V2\Auth\RegisterRequest;
use App\Models\User;
use App\Mail\WelcomeMail; // 1. Added WelcomeMail import
use Illuminate\Support\Facades\Mail; // 2. Added Mail facade import
use Illuminate\Http\JsonResponse;

class RegisterController extends Controller
{
    /**
     * Handle the incoming registration request.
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
            'nationality'   => $request->nationality,
            'age'           => $request->age,
            'password'      => $request->password, // Handled automatically if password hashing is casted in your User model
            'profile_image' => '/logo/customer-default.jpg', // Updated default fallback asset path
        ]);

        // Switched role allocation to 'customer' profile context
        $user->assignRole('customer');

        // 3. Dispatch the welcome email to Redis queue
        Mail::to($user->email)->send(new WelcomeMail($user));

        // Fire the Registered event to handle email verification pipelines
        event(new Registered($user));

        // Create the LoginRequest context container payload
        $loginRequest = new LoginRequest($request->only(['email', 'password']));

        // Auto-resolve LoginController to seamlessly log the new customer in
        return app(LoginController::class)($loginRequest);
    }
}

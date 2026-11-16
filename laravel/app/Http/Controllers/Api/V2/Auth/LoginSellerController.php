<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V2\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log; // Added Log Facade
use Symfony\Component\HttpFoundation\Response;

class LoginSellerController extends Controller
{
    /**
     * Handle the incoming request.
     *
     * @param \App\Http\Requests\Api\V2\Auth\LoginRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function __invoke(LoginRequest $request): JsonResponse
    {
        // Log the initial authentication attempt

        // 1. Fetch user by email
        $user = User::where('email', $request->email)->first();

        // 2. Verify user exists and credentials match
        if (!$user || !Hash::check($request->password, $user->password)) {
            // Log failed authentication
            Log::warning("Failed login attempt for email: {$request->email} (Invalid credentials)");

            return response()->json([
                'message' => 'Invalid email or password credentials.'
            ], Response::HTTP_BAD_REQUEST);
        }


        $token = $user->createToken(\App\Support\DeviceName::fromUserAgent($request->userAgent()))->plainTextToken; // device name shown in Settings > Sessions

        // 4. Retrieve roles assigned to the user matching Spatie's method layout
        $roles = $user->getRoleNames();

        // 5. Build dynamic return structure matching your dashboard application schema
        return response()->json([
            'access_token'  => $token,
            'token_type'    => 'Bearer',
            'id'            => $user->id,
            'roles'         => $roles
        ], Response::HTTP_OK);
    }
}

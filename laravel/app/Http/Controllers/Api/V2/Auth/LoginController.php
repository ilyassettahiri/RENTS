<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Requests\Api\V2\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Symfony\Component\HttpFoundation\Response;

class LoginController extends JsonApiController
{
    /**
     * Handle the incoming request.
     *
     * @param \App\Http\Requests\Api\V2\Auth\LoginRequest $request
     *
     * @return \Symfony\Component\HttpFoundation\Response|\LaravelJsonApi\Core\Document\Error
     * @throws \Exception
     */
    public function __invoke(LoginRequest $request): Response|Error
    {
        // 1. Fetch user by email
        $user = User::where('email', $request->email)->first();

        // 2. Verify user exists and credentials are correct
        if (!$user || !Hash::check($request->password, $user->password)) {
            return Error::fromArray([
                'title'  => Response::$statusTexts[Response::HTTP_BAD_REQUEST],
                'detail' => 'Invalid email or password credentials.',
                'status' => Response::HTTP_BAD_REQUEST,
            ]);
        }

        // 3. Issue Sanctum plain text token
        $token = $user->createToken('auth_token')->plainTextToken;

        // 4. Retrieve roles array for your frontend permission check logic
        $roles = $user->roles()->pluck('name')->toArray();

        // 5. Respond with structure matching React expectancies
        return response()->json([
            'access_token'  => $token,
            'token_type'    => 'Bearer',
            'id'            => $user->id,
            'roles'         => $roles
        ], Response::HTTP_OK);
    }
}

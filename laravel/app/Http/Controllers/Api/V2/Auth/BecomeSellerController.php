<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class BecomeSellerController extends Controller
{
    /**
     * Promote/Upgrade a customer account to a seller profile.
     *
     * @param Request $request
     * @param string|int|null $id Optional explicit User ID (falls back to Auth::id())
     * @return JsonResponse
     */
    public function updateSeller(Request $request, $id = null): JsonResponse
    {
        // 1. Resolve user by provided ID or current authenticated bearer token session
        $targetId = $id ?? Auth::id();
        $user = User::find($targetId);

        if (!$user) {
            return response()->json([
                'message' => 'User record not found.'
            ], Response::HTTP_NOT_FOUND);
        }

        // 2. Extract input payload (Supports JSON:API wrapper or flat key-value pairs)
        $rawAttributes = $request->input('data.attributes') ?? $request->all();

        // 3. Map flexible payload formats (both camelCase and snake_case)
        $data = [
            'first_name'   => $rawAttributes['firstName'] ?? $rawAttributes['first_name'] ?? $user->first_name,
            'last_name'    => $rawAttributes['lastName'] ?? $rawAttributes['last_name'] ?? $user->last_name,
            'name'         => $rawAttributes['name'] ?? trim(($rawAttributes['firstName'] ?? $user->first_name) . ' ' . ($rawAttributes['lastName'] ?? $user->last_name)),
            'email'        => $rawAttributes['email'] ?? $user->email,
            'phone_number' => $rawAttributes['phoneNumber'] ?? $rawAttributes['phone_number'] ?? $user->phone_number,
            'address'      => $rawAttributes['streetAddress'] ?? $rawAttributes['address'] ?? $rawAttributes['street_address'] ?? $user->address,
            'city'         => $rawAttributes['city'] ?? $user->city,
            'zip'          => $rawAttributes['zipCode'] ?? $rawAttributes['zip'] ?? $rawAttributes['zip_code'] ?? $user->zip,
            'country'      => $rawAttributes['country'] ?? $user->country ?? 'Morocco',
        ];

        // 4. Validate user data constraints
        $validator = Validator::make($data, [
            'first_name'   => 'required|string|max:255',
            'last_name'    => 'required|string|max:255',
            'name'         => 'required|string|max:255',
            'email'        => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'phone_number' => 'required|string|max:20',
            'address'      => 'nullable|string|max:255',
            'city'         => 'nullable|string|max:255',
            'zip'          => 'nullable|string|max:20',
            'country'      => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation errors occurred.',
                'errors'  => $validator->errors()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // 5. Update user database record
        $user->first_name   = $data['first_name'];
        $user->last_name    = $data['last_name'];
        $user->name         = $data['name'];
        $user->email        = $data['email'];
        $user->phone_number = $data['phone_number'];
        $user->address      = $data['address'];
        $user->city         = $data['city'];
        $user->zip          = $data['zip'];
        $user->country      = $data['country'];

        $user->save();

        // 6. Transition role to 'seller' (Spatie uses User::$guard_name = 'api')
        if (!$user->hasRole('seller')) {
            $user->assignRole('seller');
        }

        // 7. Return refreshed user profile payload with seller role
        return response()->json([
            'message' => 'Account successfully upgraded to merchant seller status.',
            'user'    => [
                'id'            => (string) $user->id,
                'name'          => $user->name,
                'first_name'    => $user->first_name,
                'last_name'     => $user->last_name,
                'email'         => $user->email,
                'phone_number'  => $user->phone_number,
                'address'       => $user->address,
                'city'          => $user->city,
                'zip'           => $user->zip,
                'country'       => $user->country,
                'roles'         => $user->getRoleNames(),
            ],
        ], Response::HTTP_OK);
    }
}

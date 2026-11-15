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
        // Security: a user may only update their own account (super-admins may update any).
        // Before, any logged-in account could change another user's email, phone and address.
        $authUser = $request->user();
        if (!$authUser) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }
        if ($id !== null && (int) $id !== (int) $authUser->id && !$authUser->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $targetId = $id ?? Auth::id();
        $user = User::find($targetId);

        if (!$user) {
            return response()->json([
                'message' => 'User record not found.'
            ], Response::HTTP_NOT_FOUND);
        }

        // 2. Extract input payload (Supports JSON:API wrapper or flat key-value pairs)
        $rawAttributes = $request->input('data.attributes') ?? $request->all();

        // 3. Extract and sanitize raw phone number
        $rawPhone = $rawAttributes['phoneNumber'] ?? $rawAttributes['phone_number'] ?? $user->phone_number;
        $cleanPhone = $rawPhone ? preg_replace('/[^\+0-9]/', '', $rawPhone) : null;

        // 4. Map flexible payload formats
        $data = [
            'first_name'   => trim($rawAttributes['firstName'] ?? $rawAttributes['first_name'] ?? $user->first_name),
            'last_name'    => trim($rawAttributes['lastName'] ?? $rawAttributes['last_name'] ?? $user->last_name),
            'name'         => trim($rawAttributes['name'] ?? (($rawAttributes['firstName'] ?? $user->first_name) . ' ' . ($rawAttributes['lastName'] ?? $user->last_name))),
            'email'        => strtolower(trim($rawAttributes['email'] ?? $user->email)),
            'raw_phone'    => $rawPhone,
            'phone_number' => $cleanPhone,
            'address'      => trim($rawAttributes['streetAddress'] ?? $rawAttributes['address'] ?? $rawAttributes['street_address'] ?? $user->address),
            'city'         => trim($rawAttributes['city'] ?? $user->city),
            'zip'          => trim($rawAttributes['zipCode'] ?? $rawAttributes['zip'] ?? $rawAttributes['zip_code'] ?? $user->zip),
            'country'      => $rawAttributes['country'] ?? $user->country ?? 'Morocco',
        ];

        // 5. Validate user data constraints with phone regex and unique checks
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
            'raw_phone'    => [
                'required',
                'string',
                'regex:/^\+?[\d\s()\-[#\]]{7,20}$/',
            ],
            'phone_number' => [
                'required',
                'string',
                Rule::unique('users', 'phone_number')->ignore($user->id),
            ],
            'address'      => 'nullable|string|max:255',
            'city'         => 'nullable|string|max:255',
            'zip'          => 'nullable|string|max:20',
            'country'      => 'nullable|string|max:255',
        ], [
            'raw_phone.regex'     => 'The phone number must include a valid country code (e.g., +212 6 12 34 56 78).',
            'phone_number.unique' => 'This phone number is already registered to another account.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation errors occurred.',
                'errors'  => $validator->errors()
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // 6. Update user database record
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

        // 7. Transition role to 'seller'
        if (!$user->hasRole('seller')) {
            $user->assignRole('seller');
        }

        // 8. Return refreshed user profile payload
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

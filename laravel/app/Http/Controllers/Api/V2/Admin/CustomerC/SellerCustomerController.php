<?php

namespace App\Http\Controllers\Api\V2\Admin\CustomerC;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * POST seller-customers: a seller adds a customer to their own list (dashboard "New Customer").
 *
 * The old form posted { name, description } to the JSON:API customers route, which always
 * answered 400 ("description is not a supported attribute"); the customers table also needs
 * user_id and seller_id. Like the public booking, the customer's user account is found or
 * created by email. If the seller already has this customer (same email), it is updated.
 */
class SellerCustomerController extends Controller
{
    public function store(Request $request)
    {
        $seller = $request->user();

        if ($request->filled('phone')) {
            $phone = preg_replace('/[^\d+]/', '', (string) $request->input('phone'));
            if (str_starts_with($phone, '00')) {
                $phone = '+' . substr($phone, 2);
            } elseif (preg_match('/^0\d{9}$/', $phone)) {
                $phone = '+212' . substr($phone, 1);
            }
            $request->merge(['phone' => $phone]);
        }

        $data = $request->validate([
            'first_name'  => 'required|string|max:255',
            'last_name'   => 'required|string|max:255',
            // an email or a phone: walk-in customers often have no email (App\Support\GuestEmail)
            'email'       => 'nullable|required_without:phone|email|max:255',
            'phone'       => ['nullable', 'required_without:email', 'string', 'regex:/^\+[1-9]\d{6,14}$/', 'max:20'],
            'nationality' => 'nullable|string|max:100',
            'city'        => 'nullable|string|max:100',
        ], [
            'phone.regex' => 'Enter the phone number with its country code, e.g. +212 6 12 34 56 78.',
            'email.required_without' => 'Enter an email or a phone number.',
            'phone.required_without' => 'Enter an email or a phone number.',
        ]);
        $email = !empty($data['email']) ? strtolower(trim($data['email'])) : null;

        $fullName = trim($data['first_name'] . ' ' . $data['last_name']);

        $user = User::firstOrCreate(
            ['email' => $email ?: \App\Support\GuestEmail::forPhone($data['phone'])],
            [
                'name'       => $fullName,
                'first_name' => $data['first_name'],
                'last_name'  => $data['last_name'],
                'phone'      => $data['phone'] ?? null,
                'password'   => bcrypt(Str::random(16)),
            ]
        );

        // the seller's customer: by email, or by phone when there is none
        $key = $email ? ['seller_id' => $seller->id, 'email' => $email] : ['seller_id' => $seller->id, 'phone' => $data['phone']];
        $existed = Customer::where($key)->exists();

        // withTrashed + restore: a customer the store deleted (hidden) comes back on a new booking.
        // Without it, a second row was inserted and the unique (user_id, seller_id) rule failed the request.
        $customer = Customer::withTrashed()->updateOrCreate(
            $key,
            array_filter([
                'user_id'     => $user->id,
                'first_name'  => $data['first_name'],
                'last_name'   => $data['last_name'],
                'name'        => $fullName,
                'phone'       => $data['phone'] ?? null,
                'nationality' => $data['nationality'] ?? null,
                'city'        => $data['city'] ?? null,
                'status'      => 'active',
            ], fn ($v) => $v !== null)
        );
        if ($customer->trashed()) {
            $customer->restore();
        }

        return response()->json([
            'data' => ['type' => 'customers', 'id' => (string) $customer->id, 'attributes' => ['existed' => $existed]],
        ], $existed ? 200 : 201);
    }

    /**
     * PATCH seller-customers/{id}: edit a customer of the seller's own list (customer page
     * "Edit"; it used to open a leftover "Shipping Address" dialog that saved nothing).
     */
    public function update(Request $request, $id)
    {
        $customer = Customer::where('seller_id', $request->user()->id)->find($id);
        if (!$customer) {
            return response()->json(['message' => 'Customer not found in your list.'], 404);
        }

        if ($request->filled('phone')) {
            $phone = preg_replace('/[^\d+]/', '', (string) $request->input('phone'));
            if (str_starts_with($phone, '00')) {
                $phone = '+' . substr($phone, 2);
            } elseif (preg_match('/^0\d{9}$/', $phone)) {
                $phone = '+212' . substr($phone, 1);
            }
            $request->merge(['phone' => $phone]);
        }

        $data = $request->validate([
            'first_name'  => 'sometimes|required|string|max:255',
            'last_name'   => 'sometimes|required|string|max:255',
            'email'       => 'sometimes|nullable|email|max:255',
            'phone'       => ['sometimes', 'nullable', 'string', 'regex:/^\+[1-9]\d{6,14}$/', 'max:20'],
            'nationality' => 'sometimes|nullable|string|max:100',
            'city'        => 'sometimes|nullable|string|max:100',
        ], [
            'phone.regex' => 'Enter the phone number with its country code, e.g. +212 6 12 34 56 78.',
        ]);

        // Another customer of this seller already uses that email
        if (isset($data['email']) && Customer::where('seller_id', $customer->seller_id)
                ->where('email', $data['email'])->where('id', '!=', $customer->id)->exists()) {
            return response()->json([
                'message' => 'Another customer in your list already uses this email.',
                'errors' => ['email' => ['Another customer in your list already uses this email.']],
            ], 422);
        }

        if (isset($data['first_name']) || isset($data['last_name'])) {
            $data['name'] = trim(($data['first_name'] ?? $customer->first_name) . ' ' . ($data['last_name'] ?? $customer->last_name));
        }
        $customer->update($data);

        return response()->json(['data' => ['type' => 'customers', 'id' => (string) $customer->id]]);
    }
}

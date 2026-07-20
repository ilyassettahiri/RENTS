<?php

namespace App\Http\Controllers\Api\V2\Admin\CustomerC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Customer;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailCustomerController extends JsonApiController
{
    /**
     * Display detailed attributes of customers associated with the authenticated seller's shop.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $customers = Customer::where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $customers->map(function ($customer) use ($user) {
                return [
                    'type' => 'customers',
                    'id' => (string) $customer->id,
                    'attributes' => [
                        'id' => $customer->id,
                        'name' => $customer->name ?? trim("{$customer->first_name} {$customer->last_name}"),
                        'first_name' => $customer->first_name,
                        'last_name' => $customer->last_name,
                        'email' => $customer->email,
                        'phone' => $customer->phone,
                        'gender' => $customer->gender,
                        'age' => $customer->age,
                        'nationality' => $customer->nationality,
                        'address' => $customer->address,
                        'city' => $customer->city,
                        'zip' => $customer->zip,
                        'country' => $customer->country,
                        'status' => $customer->status,
                        'admin_status' => $customer->admin_status,
                        'created_at' => $customer->created_at,
                        'updated_at' => $customer->updated_at,
                    ],
                    'relationships' => [
                        'seller' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $user->id,
                            ],
                        ],
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $customer->user_id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }
}

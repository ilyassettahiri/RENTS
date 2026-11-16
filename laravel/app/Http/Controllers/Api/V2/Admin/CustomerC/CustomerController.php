<?php

namespace App\Http\Controllers\Api\V2\Admin\CustomerC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Customer;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class CustomerController extends JsonApiController
{
    /**
     * Display a listing of customers associated with the authenticated seller's shop.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $customers = Customer::where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Bookings and revenue per customer, in one query. The list's "Revenue" column was
        // always empty (nothing was sent). Revenue is counted like the dashboard home page:
        // amount paid, or the booking total, for bookings that aren't canceled or rejected.
        $stats = \App\Models\Reservation::where('seller_id', $user->id)
            ->whereNotNull('customer_id')
            ->selectRaw("customer_id,
                SUM(CASE WHEN status NOT IN ('canceled', 'rejected') THEN 1 ELSE 0 END) AS bookings,
                SUM(CASE WHEN status NOT IN ('canceled', 'rejected') THEN COALESCE(NULLIF(total_paid, 0), total, 0) ELSE 0 END) AS revenue,
                MAX(reservationstart) AS last_booking")
            ->groupBy('customer_id')
            ->get()
            ->keyBy('customer_id');

        return response()->json([
            'data' => $customers->map(function ($customer) use ($user, $stats) {
                return [
                    'type' => 'customers',
                    'id' => (string) $customer->id,
                    'attributes' => [
                        'id' => $customer->id,
                        'name' => $customer->name ?? trim("{$customer->first_name} {$customer->last_name}"),
                        'bookings' => (int) optional($stats->get($customer->id))->bookings,
                        'revenue' => round((float) optional($stats->get($customer->id))->revenue, 2),
                        'last_booking' => optional($stats->get($customer->id))->last_booking
                            ? \Carbon\Carbon::parse($stats->get($customer->id)->last_booking, 'UTC')->toIso8601String() : null,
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

    /**
     * Display the specified customer details for the authenticated seller.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // Enforce seller isolation
        $customer = Customer::where('seller_id', $user->id)->findOrFail($route->resourceId());

        return response()->json([
            'data' => [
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
                    'user_id' => $customer->user_id,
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
            ]
        ]);
    }

    /**
     * Remove the specified customer record from the seller's workspace.
     */
    public function delete(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $id = $route->resourceId();

        // Enforce ownership check before deletion
        $customer = Customer::where('seller_id', $user->id)->find($id);

        if (!$customer) {
            return response()->json(['message' => 'Customer record not found or access denied'], 404);
        }

        $customer->delete();

        return response()->json(['message' => 'Customer record deleted successfully'], 200);
    }

    /**
     * Update customer lifecycle status.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        $customer = Customer::where('seller_id', $user->id)->findOrFail($id);
        $status = $request->input('status');

        if (in_array($status, ['active', 'inactive', 'pending', 'archived'])) {
            $customer->status = $status;
            $customer->save();
        }

        return response()->json([
            'data' => [
                'type' => 'customers',
                'id' => (string) $customer->id,
                'attributes' => [
                    'status' => $customer->status,
                ],
            ],
        ]);
    }
}

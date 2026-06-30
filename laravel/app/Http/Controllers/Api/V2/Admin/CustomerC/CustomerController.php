<?php

namespace App\Http\Controllers\Api\V2\Admin\CustomerC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Responses\ErrorResponse;
use LaravelJsonApi\Core\Responses\DataResponse;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Illuminate\Support\Facades\Storage;
use App\Enums\ItemStatus;



use App\Models\Customer;

use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class CustomerController extends JsonApiController
{


    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Nested Eager-load listing and its child table data (listable)
        $customers = Customer::with(['listing.listable'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $customers->map(function ($customer) use ($user) {
                $listing = $customer->listing;

                return [
                    'type' => 'customers',
                    'id' => $customer->id,
                    'attributes' => [
                        'name'       => $customer->name,
                        'email'      => $customer->email,
                        'phone'      => $customer->phone,
                        'status'     => $customer->status ?? 'Active',
                        'id'         => $customer->id,
                        'created_at' => $customer->created_at,

                        // 🌍 Dynamically derived fields from the central listings table
                        'title'      => $listing->title ?? 'N/A',
                        'price'      => $listing->price ?? 0,
                        'picture'    => $listing->picture ?? null,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $user->id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Lazy eager load the listing relation for the single record
        $customer = Customer::with('listing')->findOrFail($route->resourceId());
        $listing = $customer->listing;

        return response()->json([
            'data' => [
                'type' => 'customers',
                'id' => $customer->id,
                'attributes' => [
                    'name'       => $customer->name,
                    'email'      => $customer->email,
                    'status'     => $customer->status,
                    'id'         => $customer->id,
                    'user_id'    => $customer->user_id,
                    'created_at' => $customer->created_at,
                    'updated_at' => $customer->updated_at,

                    // 🌍 Central listings table specs
                    'title'      => $listing->title ?? 'N/A',
                    'price'      => $listing->price ?? 0,
                    'picture'    => $listing->picture ?? null,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ]
        ]);
    }

    public function delete(JsonApiRoute $route, Store $store)
    {
        $id = $route->resourceId();

        // ✅ Renamed variable from $listing to $customer to make the context accurate
        $customer = Customer::find($id);

        if ($customer) {
            $customer->delete();
            return response()->json(['message' => 'Customer deleted successfully'], 200);
        }

        return response()->json(['message' => 'Customer not found'], 404);
    }

    public function updateStatus(Request $request, $id)
    {
        $reservation = Customer::where('user_id', Auth::id())->findOrFail($id);
        $status = $request->input('status');

        if (in_array($status, ['active', 'pending'])) {
            $reservation->status = $status;
            $reservation->save();
        }

        return response()->json([
            'data' => [
                // ✅ Matches type structure safely
                'type' => 'customers',
                'id'   => $reservation->id,
                'attributes' => [
                    'status' => $reservation->status,
                ],
            ],
        ]);
    }


}

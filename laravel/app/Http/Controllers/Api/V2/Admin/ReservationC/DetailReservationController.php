<?php

namespace App\Http\Controllers\Api\V2\Admin\ReservationC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Carbon\Carbon;
use App\Models\Reservation;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DetailReservationController extends JsonApiController
{
    /**
     * Display detailed reservation records for the authenticated seller's fleet.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $reservations = Reservation::with(['listing', 'customer'])
            ->where('seller_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $reservations->map(function ($reservation) use ($user) {
                $listing = $reservation->listing;

                return [
                    'type' => 'reservations',
                    'id' => (string) $reservation->id,
                    'attributes' => [
                        'id' => $reservation->id,
                        'name' => $reservation->name ?? trim("{$reservation->first_name} {$reservation->last_name}"),
                        'first_name' => $reservation->first_name,
                        'last_name' => $reservation->last_name,
                        'phone' => $reservation->phone,
                        'email' => $reservation->email,
                        'city' => $reservation->city,
                        'address' => $reservation->address,
                        'zip' => $reservation->zip,
                        'country' => $reservation->country,
                        'status' => $reservation->status,
                        'admin_status' => $reservation->admin_status,
                        'created_at' => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                        // Rental Timelines
                        'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                        'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                        // Financial Specs
                        'checkout_id' => $reservation->checkout_id,
                        'payment_method' => $reservation->payment_method,
                        'total' => (float) ($reservation->total ?? 0),
                        'total_paid' => (float) ($reservation->total_paid ?? 0),
                        'total_vat' => (float) ($reservation->total_vat ?? 0),

                        // Inventory Reference
                        'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                        'title' => $listing->title ?? 'Deleted Inventory Item',
                        'price' => (float) ($listing->price ?? 0),
                        'currency' => $listing->currency ?? 'DH',
                        'picture' => $listing->picture ?? null,
                    ],
                    'relationships' => [
                        'seller' => [
                            'data' => [
                                'type' => 'users',
                                'id' => (string) $user->id,
                            ],
                        ],
                        'customer' => [
                            'data' => [
                                'type' => 'customers',
                                'id' => (string) $reservation->customer_id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }

    /**
     * Display a specific detailed reservation record.
     */
    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $id = $route->resourceId();

        // Enforce seller isolation boundary
        $reservation = Reservation::with(['listing', 'customer'])
            ->where('seller_id', $user->id)
            ->findOrFail($id);

        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => (string) $reservation->id,
                'attributes' => [
                    // Customer Profile Specs
                    'id' => $reservation->id,
                    'name' => $reservation->name ?? trim("{$reservation->first_name} {$reservation->last_name}"),
                    'first_name' => $reservation->first_name,
                    'last_name' => $reservation->last_name,
                    'phone' => $reservation->phone,
                    'email' => $reservation->email,
                    'gender' => $reservation->gender,
                    'age' => $reservation->age,
                    'nationality' => $reservation->nationality,
                    'city' => $reservation->city,
                    'address' => $reservation->address,
                    'zip' => $reservation->zip,
                    'country' => $reservation->country,
                    'status' => $reservation->status,
                    'admin_status' => $reservation->admin_status,
                    'created_at' => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                    // Rental Timelines
                    'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                    'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                    // Financial Records
                    'checkout_id' => $reservation->checkout_id,
                    'payment_method' => $reservation->payment_method,
                    'total' => (float) ($reservation->total ?? 0),
                    'total_paid' => (float) ($reservation->total_paid ?? 0),
                    'total_vat' => (float) ($reservation->total_vat ?? 0),

                    // Passenger Details
                    'adults' => $reservation->adults,
                    'children' => $reservation->children,

                    // Inventory Metadata
                    'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                    'title' => $listing->title ?? 'Deleted Inventory Item',
                    'price' => (float) ($listing->price ?? 0),
                    'currency' => $listing->currency ?? 'DH',
                    'picture' => $listing->picture ?? null,
                ],
                'relationships' => [
                    'seller' => [
                        'data' => [
                            'type' => 'users',
                            'id' => (string) $user->id,
                        ],
                    ],
                    'customer' => [
                        'data' => [
                            'type' => 'customers',
                            'id' => (string) $reservation->customer_id,
                        ],
                    ],
                ],
            ],
        ]);
    }

    /**
     * Update status from detail view toolbar.
     */
    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        $reservation = Reservation::where('seller_id', $user->id)->findOrFail($id);
        $status = strtolower($request->input('status'));

        $allowedStatuses = [
            'checking out', 'boosted', 'refunded', 'active',
            'inactive', 'pending', 'draft', 'archived',
            'deleted', 'canceled', 'paid', 'completed'
        ];

        if (in_array($status, $allowedStatuses)) {
            $reservation->status = $status;
            $reservation->save();
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => (string) $reservation->id,
                'attributes' => [
                    'status' => $reservation->status,
                ],
            ],
        ]);
    }
}

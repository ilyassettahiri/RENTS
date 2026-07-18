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
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Eager-load the listing relationship for high-speed mapping loops
        $reservations = Reservation::with('listing')
                           ->where('user_id', $user->id)
                           ->get();

        return response()->json([
            'data' => $reservations->map(function ($reservation) use ($user) {
                $listing = $reservation->listing;

                return [
                    'type' => 'reservations',
                    'id' => $reservation->id,
                    'attributes' => [
                        'id'               => $reservation->id,
                        'name'             => $reservation->name,
                        'phone'            => $reservation->phone,
                        'email'            => $reservation->email,
                        'city'             => $reservation->city ?? 'Casablanca',
                        'address'          => $reservation->address ?? 'Centre Ville',
                        'status'           => $reservation->status,
                        'created_at'       => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                        // 🗓️ Timelines
                        'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                        'reservationsend'   => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                        // 💰 Financials
                        'payment_method'   => $reservation->payment_method ?? 'Cash',
                        'total'            => (float)($reservation->total ?? 0),
                        'total_paid'       => (float)($reservation->total_paid ?? 0),

                        // 🌍 Central Listings Reference
                        'title'            => $listing->title ?? 'Deleted Inventory Item',
                        'price'            => (float)($listing->price ?? 0),
                        'currency'         => $listing->currency ?? 'dh',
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
        $id = $route->model()->id;

        // ✅ Pull specific individual reservation context with attached vehicle metadata
        $reservation = Reservation::with('listing')->where('user_id', $user->id)->findOrFail($id);
        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => $reservation->id,
                'attributes' => [
                    // 👤 Customer & Logistics Target Details
                    'name'             => $reservation->name,
                    'phone'            => $reservation->phone,
                    'email'            => $reservation->email,
                    'city'             => $reservation->city ?? 'Casablanca',
                    'address'          => $reservation->address ?? 'Centre Ville',
                    'status'           => $reservation->status,
                    'created_at'       => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                    // 🗓️ Timelines
                    'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                    'reservationsend'   => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                    // 💰 Secure Financial Records
                    'payment_method'   => $reservation->payment_method ?? 'Cash',
                    'total'            => (float)($reservation->total ?? 0),
                    'total_paid'       => (float)($reservation->total_paid ?? 0),

                    // 🌍 Central Listings Metadata
                    'title'            => $listing->title ?? 'Deleted Inventory Item',
                    'price'            => (float)($listing->price ?? 0),
                    'currency'         => $listing->currency ?? 'dh',
                    'picture'          => $listing->picture ?? null,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ],
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $reservation = Reservation::where('user_id', Auth::id())->findOrFail($id);
        $status = strtolower($request->input('status'));

        // 🔄 Updated validation array to cleanly support full lifecycle states from the frontend toolbar
        if (in_array($status, ['pending', 'active', 'completed', 'cancelled'])) {
            $reservation->status = $status;
            $reservation->save();
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => $reservation->id,
                'attributes' => [
                    'status' => $reservation->status,
                ],
            ],
        ]);
    }
}

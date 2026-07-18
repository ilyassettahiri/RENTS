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

class ReservationController extends JsonApiController
{
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // ✅ Eager-load the unified listing relationship to handle tracking vectors cleanly
        $reservations = Reservation::with('listing')
                           ->where('user_id', $user->id)
                           ->orderBy('created_at', 'desc')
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
                        'email'            => $reservation->email,
                        'phone'            => $reservation->phone,
                        'status'           => $reservation->status,
                        'created_at'       => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                        // 🗓️ Timelines
                        'reservationstart' => Carbon::parse($reservation->reservationstart)->toIso8601String(),
                        'reservationsend'   => Carbon::parse($reservation->reservationsend)->toIso8601String(),

                        // 💰 Financial State Synchronization
                        'payment_method'   => $reservation->payment_method,
                        'total'            => $reservation->total,
                        'total_paid'       => $reservation->total_paid,

                        // 🌍 Central Listings Metadata & Currency Injection
                        'title'            => $listing->title ?? 'N/A',
                        'price'            => $listing->price ?? 0,
                        'picture'          => $listing->picture ?? null,
                        'currency'         => $listing->currency ?? 'MAD',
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

        // ✅ Lazy eager load the listing table for structural reference parity
        $reservation = Reservation::with('listing')->where('user_id', $user->id)->findOrFail($id);
        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => $reservation->id,
                'attributes' => [
                    // 👤 Customer Profile Specs
                    'name'             => $reservation->name,
                    'email'            => $reservation->email,
                    'phone'            => $reservation->phone,
                    'city'             => $reservation->city ?? 'Casablanca',
                    'address'          => $reservation->address ?? 'Centre Ville',
                    'zip'              => $reservation->zip ?? '9000',
                    'country'          => $reservation->country ?? 'Morocco',
                    'status'           => $reservation->status,
                    'created_at'       => $reservation->created_at->toIso8601String(),

                    // 🗓️ Timelines
                    'reservationstart' => Carbon::parse($reservation->reservationstart)->toIso8601String(),
                    'reservationsend'   => Carbon::parse($reservation->reservationsend)->toIso8601String(),

                    // 💰 Financial Parameters
                    'payment_method'   => $reservation->payment_method,
                    'total'            => $reservation->total,
                    'total_paid'       => $reservation->total_paid,

                    // 🌍 Central Listings Specifications
                    'title'            => $listing->title ?? 'N/A',
                    'price'            => $listing->price ?? 0,
                    'picture'          => $listing->picture ?? null,
                    'currency'         => $listing->currency ?? 'MAD',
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
        $status = $request->input('status');

        // 🔄 Allowed statuses updated to reflect full customer and dashboard pipeline modifications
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

    public function delete(JsonApiRoute $route, Store $store)
    {
        $id = $route->resourceId();
        $reservation = Reservation::where('user_id', Auth::id())->find($id);

        if ($reservation) {
            $reservation->delete();
            return response()->json(['message' => 'Reservation deleted successfully'], 200);
        }

        return response()->json(['message' => 'Reservation not found'], 404);
    }
}

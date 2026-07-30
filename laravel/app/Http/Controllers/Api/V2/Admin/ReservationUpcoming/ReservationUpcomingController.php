<?php

namespace App\Http\Controllers\Api\V2\Admin\ReservationUpcoming;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Carbon\Carbon;
use App\Models\Reservation;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class ReservationUpcomingController extends JsonApiController
{
    /**
     * Display a listing of upcoming/upcoming reservations for the authenticated seller.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // High-speed multi-tenant isolation using seller_id
        $reservations = Reservation::with(['listing', 'customer'])
            ->where('seller_id', $user->id)
            ->where('status', 'upcoming')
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
                        'email' => $reservation->email,
                        'phone' => $reservation->phone,
                        'status' => $reservation->status,
                        'admin_status' => $reservation->admin_status,
                        'created_at' => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                        // Upcoming Rental Schedule
                        'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                        'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                        // Financial Specs
                        'checkout_id' => $reservation->checkout_id,
                        'payment_method' => $reservation->payment_method,
                        'total' => (float) ($reservation->total ?? 0),
                        'total_paid' => (float) ($reservation->total_paid ?? 0),

                        // Central Listing Reference
                        'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                        'title' => $listing->title ?? 'N/A',
                        'price' => (float) ($listing->price ?? 0),
                        'picture' => $listing->picture ?? null,
                        'currency' => $listing->currency ?? 'DH',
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
}

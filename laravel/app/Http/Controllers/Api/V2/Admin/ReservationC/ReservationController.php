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

use App\Mail\ReservationCancelledMail;
use Illuminate\Support\Facades\Mail;


class ReservationController extends JsonApiController
{
    /**
     * Display a listing of bookings for the authenticated seller's fleet.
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
                        'email' => $reservation->email,
                        'phone' => $reservation->phone,
                        'status' => $reservation->status,
                        'admin_status' => $reservation->admin_status,
                        'created_at' => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                        // Rental Schedule
                        'reservationstart' => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                        'reservationsend' => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,

                        // Financial Specs
                        'checkout_id' => $reservation->checkout_id,
                        'payment_method' => $reservation->payment_method,
                        'total' => (float) $reservation->total,
                        'total_paid' => (float) $reservation->total_paid,
                        'total_vat' => (float) $reservation->total_vat,

                        // Location Specs
                        'city' => $reservation->city,
                        'address' => $reservation->address,
                        'zip' => $reservation->zip,
                        'country' => $reservation->country,

                        // Vehicle Snapshot Info
                        'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                        'title' => $listing->title ?? 'N/A',
                        'price' => $listing->price ?? 0,
                        'picture' => $listing->picture ?? null,
                        'currency' => $listing->currency ?? 'MAD',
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
     * Display detailed specs of a single reservation record.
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
                    'id' => $reservation->id,
                    'name' => $reservation->name ?? trim("{$reservation->first_name} {$reservation->last_name}"),
                    'first_name' => $reservation->first_name,
                    'last_name' => $reservation->last_name,
                    'email' => $reservation->email,
                    'phone' => $reservation->phone,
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

                    // Financial Parameters
                    'checkout_id' => $reservation->checkout_id,
                    'payment_method' => $reservation->payment_method,
                    'total' => (float) $reservation->total,
                    'total_paid' => (float) $reservation->total_paid,
                    'total_vat' => (float) $reservation->total_vat,

                    // Passenger Details
                    'adults' => $reservation->adults,
                    'children' => $reservation->children,

                    // Vehicle Specifications Snapshot
                    'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                    'title' => $listing->title ?? 'N/A',
                    'price' => $listing->price ?? 0,
                    'picture' => $listing->picture ?? null,
                    'currency' => $listing->currency ?? 'MAD',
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
     * GET reservation-counts: the seller's reservations counted by status (sidebar badges).
     * The dashboard used to download every reservation with all its fields on each load just
     * to count them (59 KB for 69 reservations, growing with every booking).
     */
    public function counts(Request $request)
    {
        $byStatus = Reservation::where('seller_id', $request->user()->id)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->map(fn ($n) => (int) $n);

        return response()->json([
            'data' => [
                'upcoming' => $byStatus->get('upcoming', 0),
                'active' => $byStatus->get('active', 0),
                'ending_today' => $byStatus->get('ending_today', 0),
                // Same as the sidebar before: completed and canceled together
                'completed' => $byStatus->get('completed', 0) + $byStatus->get('canceled', 0),
                'by_status' => $byStatus,
            ],
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $user = Auth::user();

        $reservation = Reservation::where('seller_id', $user->id)->findOrFail($id);

        $allowedStatuses = [
            'pending',
            'upcoming',
            'starting_today',
            'active',
            'ending_today',
            'overdue',
            'completed',
            'canceled',
            'rejected'
        ];

        $request->validate([
            'status' => ['required', 'string', 'in:' . implode(',', $allowedStatuses)],
            'reason' => ['nullable', 'string', 'max:255'], // Optional cancellation reason from seller
        ]);

        $status = $request->input('status');

        $reservation->status = $status;
        $reservation->save();

        // Trigger email notification if the booking is canceled or rejected by seller
        if (in_array($status, ['canceled', 'rejected'])) {
            // Make sure customer user and listing relations are loaded for the email
            $reservation->load(['user', 'listing']);

            if ($reservation->user && $reservation->user->email) {
                $reason = $request->input(
                    'reason',
                    $status === 'rejected' ? 'Booking rejected by vendor' : 'Booking canceled by vendor'
                );

                Mail::to($reservation->user->email)->send(
                    new ReservationCancelledMail($reservation, $reason)
                );
            }
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => (string) $reservation->id,
                'attributes' => [
                    'id' => $reservation->id,
                    'status' => $reservation->status,
                    'updated_at' => $reservation->updated_at->toIso8601String(),
                ],
            ],
        ]);
    }


    /**
     * Delete a reservation from the vendor's workspace.
     */
    public function delete(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $id = $route->resourceId();

        $reservation = Reservation::where('seller_id', $user->id)->find($id);

        if ($reservation) {
            $reservation->delete();
            return response()->json(['message' => 'Reservation deleted successfully'], 200);
        }

        return response()->json(['message' => 'Reservation not found or access denied'], 404);
    }
}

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
                    // Number of people chosen on the site (activities, tours): was only in the new-booking email
                    'persons' => $reservation->persons !== null ? (int) $reservation->persons : null,

                    // Vehicle Specifications Snapshot
                    'listing_id' => $reservation->listing_id ? (string) $reservation->listing_id : null,
                    'title' => $listing->title ?? 'N/A',
                    'price' => $listing->price ?? 0,
                    'picture' => $listing->picture ?? null,
                    'currency' => $listing->currency ?? 'MAD',
                    // The portal's booking page reads these (Start / End for activities, tours and
                    // services, "/ hour" or "/ night" after the price); they were never sent, so every
                    // booking showed as a rental (Picked up / Returned, "Vehicle returned?")
                    'category' => $listing->category ?? null,
                    'per' => $listing->per ?? null,

                    // One-tap review links (no account needed, same as the review email) for the
                    // WhatsApp "Thank you" message, once the rental is completed and not yet reviewed.
                    // The listing page asked customers to sign in with an account that booked it.
                    'review_links' => $reservation->status === 'completed' && !$reservation->review()->exists()
                        ? ['en' => \App\Support\ReviewInvite::url($reservation, 'en'), 'fr' => \App\Support\ReviewInvite::url($reservation, 'fr')]
                        : null,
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

    /**
     * GET recent-bookings: the seller's bookings from the last 7 days (newest 15), for the
     * dashboard's notification bell. The bell used to show only bookings that arrived while
     * the dashboard was open (live events), so a booking made overnight never appeared there.
     */
    public function recentBookings(Request $request)
    {
        $rows = Reservation::with('listing:id,title,picture')
            ->where('seller_id', $request->user()->id)
            ->where('created_at', '>=', now()->subDays(7))
            ->orderByDesc('created_at')
            ->limit(15)
            ->get(['id', 'name', 'first_name', 'last_name', 'status', 'listing_id', 'created_at']);

        return response()->json([
            'data' => $rows->map(fn ($r) => [
                'id' => (string) $r->id,
                'name' => $r->name ?: trim("{$r->first_name} {$r->last_name}"),
                'status' => $r->status,
                'listing_title' => optional($r->listing)->title,
                'listing_picture' => optional($r->listing)->picture,
                'created_at' => optional($r->created_at)->toIso8601String(),
            ]),
        ]);
    }

    /**
     * GET today-schedule: what the seller has to do today, for the dashboard home's "Today"
     * panel: pickups today, returns today and pickups tomorrow, with the amount still due.
     * "Today" is Morocco time (dates are stored in UTC).
     */
    public function todaySchedule(Request $request)
    {
        $tz = 'Africa/Casablanca';
        $todayStart = Carbon::now($tz)->startOfDay();
        $range = fn (Carbon $dayStart) => [$dayStart->copy()->utc(), $dayStart->copy()->endOfDay()->utc()];

        $base = fn () => Reservation::with('listing:id,title,picture')
            ->where('seller_id', $request->user()->id);

        $row = fn ($r) => [
            'id' => (string) $r->id,
            'name' => $r->name ?: trim("{$r->first_name} {$r->last_name}"),
            'phone' => $r->phone,
            'status' => $r->status,
            'listing_title' => optional($r->listing)->title,
            'listing_picture' => optional($r->listing)->picture,
            'reservationstart' => $r->reservationstart ? Carbon::parse($r->reservationstart, 'UTC')->toIso8601String() : null,
            'reservationsend' => $r->reservationsend ? Carbon::parse($r->reservationsend, 'UTC')->toIso8601String() : null,
            'total' => (float) $r->total,
            'due' => max(0, round((float) $r->total - (float) $r->total_paid, 2)),
        ];

        [$tFrom, $tTo] = $range($todayStart);
        [$mFrom, $mTo] = $range($todayStart->copy()->addDay());

        // Activities, tours and services happen on one day and have nothing to return: they are
        // listed as starting today all day (the hourly job sets same-day bookings to "ending_today",
        // which dropped them from the pickups), and never as returns.
        $onSite = \App\Support\BookingKind::ON_SITE_CATEGORIES;
        $pickups = $base()
            ->where(function ($q) use ($onSite) {
                $q->whereIn('status', ['pending', 'upcoming', 'starting_today', 'active'])
                  ->orWhere(fn ($q2) => $q2->where('status', 'ending_today')
                      ->whereHas('listing', fn ($l) => $l->whereIn('category', $onSite)));
            })
            ->whereBetween('reservationstart', [$tFrom, $tTo])->orderBy('reservationstart')->limit(30)->get()->map($row);
        $returns = $base()->whereIn('status', ['active', 'ending_today', 'overdue'])
            ->whereDoesntHave('listing', fn ($l) => $l->whereIn('category', $onSite))
            ->whereBetween('reservationsend', [$tFrom, $tTo])->orderBy('reservationsend')->limit(30)->get()->map($row);
        // Not returned: the return date has passed and the seller has not tapped "Complete" yet
        $overdue = $base()->where('status', 'overdue')
            ->where('reservationsend', '<', $tFrom)->orderBy('reservationsend')->limit(30)->get()->map($row);
        $tomorrow = $base()->whereIn('status', ['pending', 'upcoming', 'starting_today'])
            ->whereBetween('reservationstart', [$mFrom, $mTo])->orderBy('reservationstart')->limit(30)->get()->map($row);

        return response()->json([
            'data' => [
                'date' => $todayStart->toDateString(),
                'pickups_today' => $pickups,
                'returns_today' => $returns,
                'pickups_tomorrow' => $tomorrow,
                'overdue' => $overdue,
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
        $previousStatus = $reservation->status;

        // Bringing back a canceled / rejected / completed booking (to upcoming, active...) takes
        // its dates again: refuse if another booking of the listing took them meanwhile. Before,
        // this could double-book a vehicle. Same lock and rule as checkout and manual bookings.
        $blocking = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];
        $reopening = in_array($status, $blocking, true) && !in_array($previousStatus, $blocking, true)
            // Activities, tours, excursions, services take several bookings per date: nothing to check
            && !\App\Support\BookingKind::onSite(optional($reservation->listing)->category);

        $saved = \Illuminate\Support\Facades\DB::transaction(function () use ($reservation, $status, $previousStatus, $reopening, $blocking) {
            if ($reopening) {
                \App\Models\Listing::withTrashed()->whereKey($reservation->listing_id)->lockForUpdate()->first();
                $taken = Reservation::where('listing_id', $reservation->listing_id)
                    ->where('id', '!=', $reservation->id)
                    ->whereIn('status', $blocking)
                    ->where('reservationstart', '<', Carbon::parse($reservation->reservationsend)->format('Y-m-d H:i:s'))
                    ->where('reservationsend', '>', Carbon::parse($reservation->reservationstart)->format('Y-m-d H:i:s'))
                    ->exists();
                if ($taken) {
                    return false;
                }
            }
            $reservation->status = $status;

            // Customers pay the company at pickup, and companies rarely tapped "Mark as paid": 72
            // completed rentals still counted as money to collect (2026-12-02). A rental marked
            // completed is now paid in full. What it was before is kept for 60 days, so "Undo"
            // (completed -> active again) puts the payment back as it was.
            $autoPaidKey = 'auto_paid_on_complete_' . $reservation->id;
            if ($status === 'completed' && $previousStatus !== 'completed'
                && (float) $reservation->total_paid < (float) $reservation->total) {
                \Illuminate\Support\Facades\Cache::put($autoPaidKey, [
                    'total_paid' => $reservation->total_paid,
                    'payment_status' => $reservation->payment_status,
                ], now()->addDays(60));
                $reservation->total_paid = $reservation->total;
                $reservation->payment_status = 'paid';
            } elseif ($previousStatus === 'completed' && $status !== 'completed'
                && ($before = \Illuminate\Support\Facades\Cache::pull($autoPaidKey))) {
                $reservation->total_paid = $before['total_paid'];
                $reservation->payment_status = $before['payment_status'];
            }

            $reservation->save();
            return true;
        });

        if (!$saved) {
            return response()->json([
                'message' => 'Another booking already has this listing for some of these dates, so this booking can\'t be reopened. Change its dates first.',
                'code' => 'dates_unavailable',
            ], 409);
        }

        // Rental done: thank the customer and ask for a review (once: only when the status changes
        // to completed and the booking has no review yet). Queued; a mail problem never blocks
        // the status change.
        if ($status === 'completed' && $previousStatus !== 'completed' && !$reservation->review()->exists()) {
            try {
                $reservation->load(['user', 'listing', 'seller.onlinestore']);
                $to = optional($reservation->user)->email ?: $reservation->email;
                // Cache::add only succeeds the first time, so marking the booking completed
                // again (after setting it back to active by mistake) doesn't send a second email
                if ($to && \Illuminate\Support\Facades\Cache::add('review_request_sent_' . $reservation->id, 1, now()->addDays(60))) {
                    Mail::to($to)->queue(new \App\Mail\ReviewRequestMail($reservation));
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Review request email not queued for reservation ' . $reservation->id . ': ' . $e->getMessage());
            }
        }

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

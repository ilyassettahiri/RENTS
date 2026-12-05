<?php

namespace App\Http\Controllers\Api\V2\Admin\ReservationC;

use App\Http\Controllers\Controller;
use App\Mail\ReservationConfirmationMail;
use App\Models\Customer;
use App\Models\Listing;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

/**
 * POST seller-reservations: a seller records a booking themselves (walk-in, phone, WhatsApp).
 *
 * The dashboard's "New Reservation" page used to be empty. This follows the public booking
 * (ReservationFrontController::createReservation): same double-booking check under a lock,
 * same customer record and guest user by email. Differences: the listing must be the seller's
 * own, the seller may set the price and the amount already paid, and the customer is emailed
 * a confirmation only if the seller asks for it (no "new booking" email to the seller).
 */
class SellerReservationController extends Controller
{
    // Same as ReservationFrontController::BLOCKING_STATUSES
    private const BLOCKING_STATUSES = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];

    public function store(Request $request)
    {
        $seller = $request->user();

        // Phone: keep "+" and digits; a Moroccan local number "06..." becomes "+2126..."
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
            'listing_id'       => 'required|integer',
            'first_name'       => 'required|string|max:255',
            'last_name'        => 'required|string|max:255',
            // optional: walk-in / WhatsApp customers often have none (see App\Support\GuestEmail)
            'email'            => 'nullable|email|max:255',
            'phone'            => ['required', 'string', 'regex:/^\+[1-9]\d{6,14}$/', 'max:20'],
            'nationality'      => 'nullable|string|max:100',
            'reservationstart' => 'required|date',
            'reservationsend'  => 'required|date|after:reservationstart',
            'total'            => 'nullable|numeric|min:0',
            'total_paid'       => 'nullable|numeric|min:0',
            'payment_method'   => 'nullable|string|in:ondelivery,bank_transfer',
            'notify_customer'  => 'nullable|boolean',
            // number of people (activities, tours, services); 1 when not sent, as before
            'persons'          => 'nullable|integer|min:1|max:50',
        ], [
            'phone.regex' => 'Enter the phone number with its country code, e.g. +212 6 12 34 56 78.',
        ]);

        $listing = Listing::whereKey($data['listing_id'])->where('user_id', $seller->id)->first();
        if (!$listing) {
            return response()->json(['message' => 'Listing not found in your account.'], 404);
        }

        $start = Carbon::parse($data['reservationstart']);
        $end = Carbon::parse($data['reservationsend']);

        if ($this->overlaps($listing->id, $start, $end)) {
            return $this->unavailable();
        }

        $days = max(1, (int) ceil(max(1, $start->diffInHours($end)) / 24));
        $total = isset($data['total']) ? (float) $data['total'] : $listing->rentalTotal((int) $days); // weekly / monthly prices too
        $paid = min((float) ($data['total_paid'] ?? 0), $total);
        $paymentStatus = $paid <= 0 ? 'unpaid' : ($paid >= $total ? 'paid' : 'deposit_paid');
        $status = $start->isToday() || $start->isPast() ? 'active' : 'upcoming';
        $fullName = trim($data['first_name'] . ' ' . $data['last_name']);

        // Same as the public booking: the customer's user account is found or created by email.
        // Without an email, by a placeholder built from the phone number (never emailed).
        $email = !empty($data['email']) ? strtolower(trim($data['email'])) : null;
        $accountEmail = $email ?: \App\Support\GuestEmail::forPhone($data['phone']);
        $user = User::firstOrCreate(
            ['email' => $accountEmail],
            [
                'name'       => $fullName,
                'first_name' => $data['first_name'],
                'last_name'  => $data['last_name'],
                'phone'      => $data['phone'],
                'password'   => bcrypt(Str::random(16)),
            ]
        );

        // The seller's customer record: by email, or by phone when there is none (so two
        // customers without email are not merged into one)
        // withTrashed + restore: a customer the store deleted (hidden) comes back on a new booking.
        // Without it, a second row was inserted and the unique (user_id, seller_id) rule failed the request.
        $customer = Customer::withTrashed()->updateOrCreate(
            $email ? ['seller_id' => $seller->id, 'email' => $email] : ['seller_id' => $seller->id, 'phone' => $data['phone']],
            array_filter([
                'user_id'     => $user->id,
                'listing_id'  => $listing->id,
                'first_name'  => $data['first_name'],
                'last_name'   => $data['last_name'],
                'name'        => $fullName,
                'phone'       => $data['phone'],
                'nationality' => $data['nationality'] ?? null,
                'status'      => 'active',
            ], fn ($v) => $v !== null)
        );
        if ($customer->trashed()) {
            $customer->restore();
        }

        $reservationData = [
            'seller_id'        => $seller->id,
            'customer_id'      => $customer->id,
            'user_id'          => $user->id,
            'listing_id'       => $listing->id,
            'onlinestore_id'   => $listing->bookingStoreId(), // never the seller's account ID
            'checkout_id'      => Str::random(30),
            'first_name'       => $data['first_name'],
            'last_name'        => $data['last_name'],
            'name'             => $fullName,
            'email'            => $email,
            'phone'            => $data['phone'],
            'nationality'      => $data['nationality'] ?? null,
            'persons'          => (int) ($data['persons'] ?? 1),
            'payment_method'   => $data['payment_method'] ?? 'ondelivery',
            'payment_status'   => $paymentStatus,
            'status'           => $status,
            'admin_status'     => 'approved',
            'total'            => $total,
            'total_paid'       => $paid,
            'reservationstart' => $start->format('Y-m-d H:i:s'),
            'reservationsend'  => $end->format('Y-m-d H:i:s'),
        ];

        // Locked re-check, like the public booking, so two bookings at the same moment can't overlap.
        $reservation = DB::transaction(function () use ($listing, $start, $end, $reservationData) {
            Listing::whereKey($listing->id)->lockForUpdate()->first();
            if ($this->overlaps($listing->id, $start, $end)) {
                return null;
            }
            return Reservation::create($reservationData);
        });

        if (!$reservation) {
            return $this->unavailable();
        }

        if (!empty($data['notify_customer']) && $reservation->email) {
            Mail::to($reservation->email)->queue(new ReservationConfirmationMail($reservation, $listing));
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => (string) $reservation->id,
                'attributes' => [
                    'status' => $reservation->status,
                    'payment_status' => $reservation->payment_status,
                    'total' => (float) $reservation->total,
                    'total_paid' => (float) $reservation->total_paid,
                    'days' => $days,
                ],
            ],
        ], 201);
    }

    /**
     * PATCH seller-reservations/{id}: the seller changes a booking (extension, new dates, price,
     * amount paid, customer contact). The reservation page's "Edit" used to open a leftover
     * "Shipping Address" dialog that saved nothing. Only the seller's own reservations; the
     * double-booking check ignores the reservation itself. No email is sent.
     */
    public function update(Request $request, $id)
    {
        $seller = $request->user();
        $reservation = Reservation::where('seller_id', $seller->id)->find($id);
        if (!$reservation) {
            return response()->json(['message' => 'Reservation not found in your account.'], 404);
        }
        if (in_array($reservation->status, ['completed', 'canceled', 'rejected'], true)
            && ($request->has('reservationstart') || $request->has('reservationsend'))) {
            return response()->json(['message' => 'The dates of a finished or canceled reservation can no longer be changed.'], 422);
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
            'reservationstart' => 'sometimes|date',
            'reservationsend'  => 'sometimes|date',
            'total'            => 'sometimes|numeric|min:0',
            'total_paid'       => 'sometimes|numeric|min:0',
            'first_name'       => 'sometimes|string|max:255',
            'last_name'        => 'sometimes|string|max:255',
            // empty for walk-in bookings made without an email (it refused every edit of those)
            'email'            => 'sometimes|nullable|email|max:255',
            'phone'            => ['sometimes', 'string', 'regex:/^\+[1-9]\d{6,14}$/', 'max:20'],
            'persons'          => 'sometimes|integer|min:1|max:50',
        ], [
            'phone.regex' => 'Enter the phone number with its country code, e.g. +212 6 12 34 56 78.',
        ]);

        $start = Carbon::parse($data['reservationstart'] ?? $reservation->reservationstart);
        $end = Carbon::parse($data['reservationsend'] ?? $reservation->reservationsend);
        if ($end->lte($start)) {
            return response()->json(['message' => 'The end must be after the start.', 'errors' => ['reservationsend' => ['The end must be after the start.']]], 422);
        }

        $total = (float) ($data['total'] ?? $reservation->total);
        $paid = min((float) ($data['total_paid'] ?? $reservation->total_paid), $total);

        $changes = [
            'reservationstart' => $start->format('Y-m-d H:i:s'),
            'reservationsend'  => $end->format('Y-m-d H:i:s'),
            'total'            => $total,
            'total_paid'       => $paid,
            'payment_status'   => $paid <= 0 ? 'unpaid' : ($paid >= $total ? 'paid' : 'deposit_paid'),
        ];
        foreach (['first_name', 'last_name', 'email', 'phone', 'persons'] as $field) {
            if (array_key_exists($field, $data)) {
                $changes[$field] = $data[$field];
            }
        }
        if (isset($changes['first_name']) || isset($changes['last_name'])) {
            $changes['name'] = trim(($changes['first_name'] ?? $reservation->first_name) . ' ' . ($changes['last_name'] ?? $reservation->last_name));
        }

        // Locked re-check, ignoring this reservation itself (an extension must not clash with its own dates).
        // Only when the dates change: recording a payment or a new price on a booking that already
        // overlaps another one (older data) was refused with "already booked".
        $datesChanged = !$start->equalTo(Carbon::parse($reservation->reservationstart))
            || !$end->equalTo(Carbon::parse($reservation->reservationsend));
        $saved = DB::transaction(function () use ($reservation, $start, $end, $changes, $datesChanged) {
            Listing::whereKey($reservation->listing_id)->lockForUpdate()->first();
            if ($datesChanged && $this->overlaps($reservation->listing_id, $start, $end, $reservation->id)) {
                return false;
            }
            $reservation->update($changes);
            return true;
        });

        if (!$saved) {
            return $this->unavailable();
        }

        return response()->json([
            'data' => [
                'type' => 'reservations',
                'id' => (string) $reservation->id,
                'attributes' => [
                    'reservationstart' => $reservation->reservationstart,
                    'reservationsend' => $reservation->reservationsend,
                    'total' => (float) $reservation->total,
                    'total_paid' => (float) $reservation->total_paid,
                    'payment_status' => $reservation->payment_status,
                ],
            ],
        ]);
    }

    private function overlaps(int $listingId, Carbon $start, Carbon $end, ?int $ignoreId = null): bool
    {
        // Activities, tours, excursions, services: several customers can book the same date (a
        // group outing, not one vehicle). The company rejects or cancels a booking when it's full.
        if (\App\Support\BookingKind::onSite(Listing::whereKey($listingId)->value('category'))) {
            return false;
        }

        return Reservation::where('listing_id', $listingId)
            ->whereIn('status', self::BLOCKING_STATUSES)
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->where('reservationstart', '<', $end->format('Y-m-d H:i:s'))
            ->where('reservationsend', '>', $start->format('Y-m-d H:i:s'))
            ->exists();
    }

    private function unavailable()
    {
        return response()->json([
            'message' => 'This listing is already booked for some of these dates. Choose other dates.',
            'code' => 'dates_unavailable',
        ], 409);
    }
}

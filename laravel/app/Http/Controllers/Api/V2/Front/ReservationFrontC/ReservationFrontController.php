<?php

namespace App\Http\Controllers\Api\V2\Front\ReservationFrontC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use App\Models\Listing;
use App\Models\Reservation;
use App\Models\Customer;
use App\Models\Discount;
use App\Models\User;
use App\Jobs\BroadcastReservationJob;

use App\Mail\NewBookingSellerMail;

use Illuminate\Support\Facades\Mail;
use App\Mail\ReservationConfirmationMail;


class ReservationFrontController extends Controller
{
    /**
     * A customer may cancel their own booking until 24 hours before pickup, if it hasn't started.
     */
    private static function customerCanCancel(Reservation $reservation): bool
    {
        return in_array($reservation->status, ['pending', 'upcoming'], true)
            && $reservation->reservationstart
            && Carbon::parse($reservation->reservationstart, 'UTC')->greaterThan(now('UTC')->addHours(24));
    }

    /**
     * POST customerreservation/{id}/cancel: the customer cancels their own booking (until 24h
     * before pickup). The dates are freed (canceled bookings don't block availability) and the
     * seller is emailed. Before, only the seller could cancel.
     */
    public function cancelCustomerReservation(Request $request, $id)
    {
        $authUser = Auth::user();
        if (!$authUser) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $data = $request->validate(['reason' => 'nullable|string|max:255']);

        $reservation = Reservation::with(['listing', 'seller'])
            ->where('id', $id)
            ->where('seller_id', '!=', $authUser->id)
            ->where(function ($query) use ($authUser) {
                $query->where('user_id', $authUser->id)->orWhere('email', $authUser->email);
            })
            ->first();

        if (!$reservation) {
            return response()->json(['message' => 'Reservation not found or unauthorized access.'], 404);
        }

        if (!self::customerCanCancel($reservation)) {
            return response()->json([
                'message' => 'This booking can no longer be cancelled online. Please contact the rental provider.',
            ], 422);
        }

        $reservation->status = 'canceled';
        $reservation->save();

        try {
            $sellerEmail = optional($reservation->seller)->email;
            if ($sellerEmail) {
                Mail::to($sellerEmail)->queue(new \App\Mail\CustomerCancelledSellerMail($reservation, $data['reason'] ?? null));
            }
            // and the dashboard bell
            if ($reservation->seller) {
                $reservation->seller->notify(new \App\Notifications\ReservationCancelledByCustomerNotification($reservation));
            }
            // a confirmation for the customer (in their language; says what is owed and links to
            // other rentals in the same city)
            $customerEmail = $reservation->email ?: $authUser->email;
            if ($customerEmail) {
                Mail::to($customerEmail)->queue(new \App\Mail\ReservationCancelledMail($reservation, 'Cancelled as requested'));
            }
        } catch (\Throwable $e) {
            Log::warning('Customer cancellation email not queued for reservation ' . $reservation->id . ': ' . $e->getMessage());
        }

        return response()->json(['data' => ['id' => (string) $reservation->id, 'status' => $reservation->status]]);
    }

    /**
     * Retrieve ONLY reservations made BY the authenticated user as a customer/renter.
     */
    public function getCustomerReservations(Request $request)
    {
        $authUser = Auth::user();

        if (!$authUser) {
            return response()->json([
                'data' => [],
                'message' => 'Unauthorized'
            ], 401);
        }

        // 🎯 Query bookings belonging to the user (by user_id OR registered email)
        // 🚫 Explicitly exclude bookings where seller_id matches auth ID to prevent sellers seeing store orders here
        $reservations = Reservation::with(['listing.listingsimg', 'listing.user'])
            ->where('seller_id', '!=', $authUser->id)
            ->where(function ($query) use ($authUser) {
                $query->where('user_id', $authUser->id)
                      ->orWhere('email', $authUser->email);
            })
            ->latest()
            ->get();

        $formattedData = $reservations->map(function ($reservation) {
            $listing = $reservation->listing;

            return [
                'type' => 'reservations',
                'id'   => (string) $reservation->id,
                'attributes' => [
                    'id'               => $reservation->id,
                    'checkout_id'      => $reservation->checkout_id,
                    'status'           => $reservation->status ?? 'pending',
                    'admin_status'     => $reservation->admin_status ?? 'pending',
                    'payment_method'   => $reservation->payment_method,
                    'total'            => (float) $reservation->total,
                    'total_paid'       => (float) $reservation->total_paid,
                    'reservationstart' => $reservation->reservationstart,
                    'reservationsend'   => $reservation->reservationsend,
                    'persons'          => $reservation->persons !== null ? (int) $reservation->persons : null, // number of people chosen on the site
                    'created_at'       => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                    'customer_info' => [
                        'first_name'   => $reservation->first_name,
                        'last_name'    => $reservation->last_name,
                        'email'        => $reservation->email,
                        'phone'        => $reservation->phone,
                        'city'         => $reservation->city,
                    ],

                    'listing' => $listing ? [
                        'id'        => (string) $listing->id,
                        'title'     => $listing->title ?? 'N/A',
                        'price'     => (float) ($listing->price ?? 0),
                        ...\App\Models\Listing::longStayAttributes($listing), // rate applied to this booking's length
                        'currency'  => $listing->currency ?? 'MAD',
                        'city'      => $listing->city,
                        'category'  => $listing->category,
                        'url'       => $listing->url,
                        'per'       => $listing->per ?? 'day',
                        'picture'   => $listing->picture ?? optional($listing->listingsimg->first())->picturesmall,
                        'seller'    => $listing->user ? [
                            'id'    => (string) $listing->user->id,
                            'name'  => $listing->user->name,
                            'phone' => $listing->user->phone_number,
                        ] : null,
                    ] : null,
                ],
            ];
        });

        return response()->json([
            'data' => $formattedData,
        ]);
    }


    public function getCustomerReservation(Request $request, $id)
    {

        $authUser = Auth::user();

        if (!$authUser) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 401);
        }

        // 🎯 Query single booking ensuring it belongs to the authenticated user and isn't their own seller listing
        $reservation = Reservation::with(['listing.listingsimg', 'listing.user.onlinestore'])
            ->where('id', $id)
            ->where('seller_id', '!=', $authUser->id)
            ->where(function ($query) use ($authUser) {
                $query->where('user_id', $authUser->id)
                      ->orWhere('email', $authUser->email);
            })
            ->first();

        if (!$reservation) {
            return response()->json([
                'message' => 'Reservation not found or unauthorized access.'
            ], 404);
        }

        $listing = $reservation->listing;

        $data = [
            'type' => 'reservations',
            'id'   => (string) $reservation->id,
            'attributes' => [
                'id'               => $reservation->id,
                'checkout_id'      => $reservation->checkout_id,
                'status'           => $reservation->status ?? 'pending',
                // the customer can cancel it themself (button on their booking page)
                'can_cancel'       => self::customerCanCancel($reservation),
                'admin_status'     => $reservation->admin_status ?? 'pending',
                'payment_method'   => $reservation->payment_method,
                'total'            => (float) $reservation->total,
                'total_paid'       => (float) $reservation->total_paid,
                'reservationstart' => $reservation->reservationstart,
                'reservationsend'   => $reservation->reservationsend,
                'persons'          => $reservation->persons !== null ? (int) $reservation->persons : null, // number of people chosen on the site
                'created_at'       => $reservation->created_at ? $reservation->created_at->toIso8601String() : null,

                'customer_info' => [
                    'first_name'   => $reservation->first_name,
                    'last_name'    => $reservation->last_name,
                    'email'        => $reservation->email,
                    'phone'        => $reservation->phone,
                    'city'         => $reservation->city,
                ],

                'listing' => $listing ? [
                    'id'        => (string) $listing->id,
                    'title'     => $listing->title ?? 'N/A',
                    'price'     => (float) ($listing->price ?? 0),
                    ...\App\Models\Listing::longStayAttributes($listing), // rate applied to this booking's length
                    'currency'  => $listing->currency ?? 'MAD',
                    'city'      => $listing->city,
                    'category'  => $listing->category,
                    'url'       => $listing->url,
                    'per'       => $listing->per ?? 'day',
                    'picture'   => $listing->picture ?? optional($listing->listingsimg->first())->picturesmall,
                    // The rental shop, as the customer knows it: store name, store phone (it showed the
                    // owner's personal name and phone), and where to pick up (the listing's address,
                    // else the store's).
                    'seller'    => $listing->user ? [
                        'id'      => (string) $listing->user->id,
                        'name'    => optional($listing->user->onlinestore)->name ?: $listing->user->name,
                        'phone'   => optional($listing->user->onlinestore)->phone ?: $listing->user->phone_number,
                        'email'   => optional($listing->user->onlinestore)->email,
                        'address' => (function () use ($listing) {
                            $street = trim((string) ($listing->address ?: optional($listing->user->onlinestore)->address));
                            $city = ucfirst(trim((string) ($listing->city ?: optional($listing->user->onlinestore)->city)));
                            // the city only when the address doesn't already name it
                            return ($city && stripos($street, $city) === false) ? trim("{$street}, {$city}", ', ') : $street;
                        })(),
                        'store_url' => optional($listing->user->onlinestore)->url,
                    ] : null,
                ] : null,
            ],
        ];

        return response()->json([
            'data' => $data,
        ]);
    }


    /**
     * Fetch listing specifications for the frontend checkout drawer.
     */
    public function getCheckoutDetails(Request $request, $category, $url)
    {
        // Found even when paused, so the customer gets a clear "unavailable" answer.
        $listing = Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)
            ->where('category', $category)
            ->where('url', $url)
            ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // The seller paused this listing: no booking.
        if (!$listing->isPubliclyVisible()) {
            return response()->json([
                'message' => 'This listing is currently unavailable.',
                'code'    => 'listing_unavailable',
            ], 409);
        }

        // The company the customer books with, shown on the checkout ("You book with … · Verified
        // company"). Public data only, the same as on the listing page.
        $user = $listing->user;
        $userStore = $user ? $user->onlinestore : null;

        return response()->json([
            'data' => [
                'type' => $listing->category,
                'id'   => (string) $listing->id,
                'attributes' => [
                    'id'          => $listing->id,
                    'title'       => $listing->title,
                    'price'       => (float) $listing->price,
                    'currency'    => $listing->currency ?? 'DH',
                    'description' => $listing->description,
                    'picture'     => $listing->picture,
                    'category'    => $listing->category,
                    'url'         => $listing->url,
                    'city'        => $listing->city,
                    'address'     => $listing->address,
                    'per'         => $listing->per,
                    'created_at'  => $listing->created_at,
                    'startdate'   => $listing->startdate ?? null,
                    'enddate'     => $listing->enddate ?? null,
                    'seller'      => [
                        'name'     => $userStore ? $userStore->name : ($user->name ?? 'Partner Rents'),
                        'url'      => $userStore ? $userStore->url : null,
                        'verified' => \App\Support\StoreVerification::isVerified($userStore),
                    ],
                ],
            ],
        ]);
    }

    /**
     * Create a public storefront reservation with auto-linking support for guest checkout.
     */
    public function createReservation(Request $request, $category, $url)
    {
        // 🧼 0. Sanitize phone number to standard E.164 (+212612345678) before validation
        if ($request->has('phoneNumber')) {
            $rawPhone = $request->input('phoneNumber');
            // Retains leading '+' and digits only, stripping all spaces, dashes, and brackets
            $sanitizedPhone = preg_replace('/[^\d+]/', '', $rawPhone);
            $request->merge(['phoneNumber' => $sanitizedPhone]);
        }

        $validatedData = $request->validate([
            'firstName'        => 'required|string|max:255',
            'lastName'         => 'required|string|max:255',
            // optional: sellers don't need them to hand over a rental (fewer checkout fields)
            'gender'           => 'nullable|string|in:male,female',
            'age'              => 'required|integer|min:16|max:100',
            'nationality'      => 'required|string|max:100',
            'city'             => 'nullable|string|max:100',
            'fullAddress'      => 'required|string|max:255',
            'email'            => 'required|email|max:255',
            'guests'           => 'required|integer|min:1|max:50', // was any integer (0, -3, 999…)
            'phoneNumber'      => ['required', 'string', 'regex:/^\+[1-9]\d{6,14}$/', 'max:20'],
            // No online payment on rents.ma: the customer pays the company at pickup. "creditcard" and
            // "cmi" were accepted and saved the booking as paid although nothing was charged.
            'payment_method'   => 'required|string|in:ondelivery,bank_transfer',
            'reservationstart' => 'required|date',
            'reservationsend'  => 'required|date|after:reservationstart',
            'discount_code'    => 'nullable|string|max:50',
            // Language of the site the customer booked on: their emails are sent in it
            'locale'           => 'nullable|string|in:fr,en',
        ]);

        // Found even when paused, so the customer gets a clear "unavailable" answer.
        $listing = Listing::withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)
            ->where('category', $category)
            ->where('url', $url)
            ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // The seller paused this listing: no booking.
        if (!$listing->isPubliclyVisible()) {
            return response()->json([
                'message' => 'This listing is currently unavailable.',
                'code'    => 'listing_unavailable',
            ], 409);
        }

        // 📅 Dates the calendar already prevents, checked here too (an old checkout tab could send
        // a pickup in the past, which was saved and marked "active" at once). Before any user,
        // customer or email is created.
        $requestedStart = Carbon::parse($validatedData['reservationstart'])->toDateString();
        $requestedEnd   = Carbon::parse($validatedData['reservationsend'])->toDateString();
        if ($requestedStart < now()->toDateString()) {
            return response()->json([
                'message' => 'The pickup date is in the past. Please choose new dates.',
                'code'    => 'dates_invalid',
            ], 422);
        }
        $windowStart = $listing->startdate ? Carbon::parse($listing->startdate)->toDateString() : null;
        $windowEnd   = $listing->enddate ? Carbon::parse($listing->enddate)->toDateString() : null;
        if (($windowStart && $requestedStart < $windowStart) || ($windowEnd && $requestedEnd > $windowEnd)) {
            return response()->json([
                'message' => 'These dates are outside the period this listing can be rented.',
                'code'    => 'dates_invalid',
            ], 422);
        }

        // 🚫 Double-booking guard (quick check): refuse before creating any guest user, customer
        // record or email. The same check runs again under a lock right before the insert.
        if ($this->hasOverlappingReservation(
            $listing->id,
            Carbon::parse($validatedData['reservationstart']),
            Carbon::parse($validatedData['reservationsend'])
        )) {
            return $this->datesUnavailableResponse();
        }

        $sellerId = $listing->user_id; // Vendor/Merchant ID
        $fullName = trim($validatedData['firstName'] . ' ' . $validatedData['lastName']);

        // 🎯 1. Satisfy Non-Nullable `user_id` Constraint:
        // Fetch authenticated user, or find existing user by email, or auto-create a guest user account
        $user = Auth::user() ?? User::firstOrCreate(
            ['email' => $validatedData['email']],
            [
                'name'       => $fullName,
                'first_name' => $validatedData['firstName'],
                'last_name'  => $validatedData['lastName'],
                'phone'      => $validatedData['phoneNumber'],
                'password'   => bcrypt(Str::random(16)), // Temporary password for guest auto-creation
            ]
        );

        // ⏱️ 2. Hourly & Daily Rental Calculation
        $start = Carbon::parse($validatedData['reservationstart']);
        $end   = Carbon::parse($validatedData['reservationsend']);

        $rentalHours = max(1, $start->diffInHours($end));
        $rentalDays  = max(1, (int) ceil($rentalHours / 24));

        // Per hour / tour / trip: one booking, price counted once (a 200 MAD transfer was saved as
        // 1,400 MAD when the visitor's 7-day scooter range was carried over).
        if ($listing->isPerBooking()) {
            $rentalDays = 1;
        }

        // Weekly / monthly price per day from 7 / 30 days when the company set one (Listing::rentalTotal)
        $totalPrice = $listing->rentalTotal($rentalDays);

        // Code applied at checkout: same rule as "Apply", so the saved total is the one shown.
        $discountId = null;
        if (!empty($validatedData['discount_code'])) {
            [$discount, $discountError] = $this->resolveDiscount($validatedData['discount_code'], $listing, $totalPrice);
            if (!$discount) {
                return response()->json(['message' => $discountError, 'code' => 'discount_invalid'], 422);
            }
            $totalPrice = $this->applyDiscount($totalPrice, $discount);
            $discountId = $discount->id;
        }

        // 💳 3. Financial & Payment Status Rules
        // Always unpaid at booking: the company records the payment when it collects it.
        $totalPaid     = 0.00;
        $paymentStatus = 'unpaid';

        // 🚦 4. Operational Status Rules
        // New bookings default to 'pending' for agency review (or 'upcoming' if paid online)
        $operationalStatus = $start->isToday() || $start->isPast() ? 'active' : 'upcoming';

        $checkout_id = Str::random(30);

        // 👥 5. Synchronize or create customer profile bound to vendor workspace (seller_id)
        // withTrashed + restore: a customer the store deleted (hidden) comes back on a new booking.
        // Without it, a second row was inserted and the unique (user_id, seller_id) rule failed the request.
        $customer = Customer::withTrashed()->updateOrCreate(
            [
                'seller_id' => $sellerId,
                'email'     => $validatedData['email'],
            ],
            [
                'user_id'     => $user->id,
                'listing_id'  => $listing->id,
                'first_name'  => $validatedData['firstName'],
                'last_name'   => $validatedData['lastName'],
                'name'        => $fullName,
                'phone'       => $validatedData['phoneNumber'],
                'address'     => $validatedData['fullAddress'],
                'age'         => $validatedData['age'],

                'nationality' => $validatedData['nationality'],
                'status'      => 'active',
            ] + array_filter([
                // only when given, so a repeat booking doesn't erase what the seller already has
                'city'        => $validatedData['city'] ?? null,
                'gender'      => $validatedData['gender'] ?? null,
            ], fn ($v) => $v !== null && $v !== '')
        );
        if ($customer->trashed()) {
            $customer->restore();
        }

        // 📝 6. Establish reservation record
        $reservationData = [
            'seller_id'        => $sellerId,           // Vendor ID
            'customer_id'      => $customer->id,       // Vendor CRM profile
            'user_id'          => $user->id,           // Bound user ID (Guaranteed non-null)
            'listing_id'       => $listing->id,
            'onlinestore_id'   => $listing->bookingStoreId(), // never the seller's account ID

            'checkout_id'      => $checkout_id,
            'first_name'       => $validatedData['firstName'],
            'last_name'        => $validatedData['lastName'],
            'name'             => $fullName,
            'email'            => $validatedData['email'],
            'phone'            => $validatedData['phoneNumber'],
            'address'          => $validatedData['fullAddress'],
            'city'             => $validatedData['city'] ?? null,
            'gender'           => $validatedData['gender'] ?? null,
            'age'              => $validatedData['age'],
            'nationality'      => $validatedData['nationality'],
            'locale'           => $validatedData['locale'] ?? null,

            'persons'          => $validatedData['guests'],

            'payment_method'   => $validatedData['payment_method'],
            'payment_status'   => $paymentStatus,       // ⚡ 'paid' or 'unpaid'
            'status'           => $operationalStatus,   // ⚡ 'pending'
            'admin_status'     => 'approved',           // ⚡ Matched DB Enum ('approved')

            'total'            => $totalPrice,
            'total_paid'       => $totalPaid,
            'discount_id'      => $discountId,

            'reservationstart' => $start->format('Y-m-d H:i:s'),
            'reservationsend'   => $end->format('Y-m-d H:i:s'),
        ];

        // 🔒 Double-booking guard (locked check): the listing row is locked for this transaction,
        // so two customers booking the same listing at the same moment are handled one after the
        // other, and the second one sees the first one's reservation.
        $reservation = DB::transaction(function () use ($listing, $start, $end, $reservationData) {
            Listing::whereKey($listing->id)->lockForUpdate()->first();

            if ($this->hasOverlappingReservation($listing->id, $start, $end)) {
                return null;
            }

            return Reservation::create($reservationData);
        });

        if (!$reservation) {
            return $this->datesUnavailableResponse();
        }

        // 🛰️ Dispatch transaction updates asynchronously
        BroadcastReservationJob::dispatch($reservation);


        Mail::to($reservation->email)->queue(new ReservationConfirmationMail($reservation, $listing));



        // 📧 3. Send New Booking Alert to Seller / Host
        $listing->load('user'); // Ensure listing owner is loaded
        $sellerEmail = $listing->user->email ?? null;

        if ($sellerEmail) {
            Mail::to($sellerEmail)->send(new NewBookingSellerMail($reservation));
        }



        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => (string) $listing->id,
                'attributes' => [
                    'reservation_id' => $reservation->id,
                    'customer_id'    => $customer->id,
                    'checkout_id'    => $checkout_id,
                    'total'          => (float) $reservation->total,
                    'total_paid'     => (float) $reservation->total_paid,
                    'days'           => $rentalDays,
                    'status'         => $reservation->status,
                    'payment_status' => $reservation->payment_status,
                    'is_guest'       => !Auth::check(),
                ],
            ],
        ]);
    }


    public function checkDiscount(Request $request)
    {
        $validatedData = $request->validate([
            'discount_code' => 'required|string',
            'url'           => 'required|string',
            'amount'        => 'nullable|numeric|min:0',
        ]);

        $listing = Listing::where('url', $validatedData['url'])->first();

        if (!$listing) {
            return response()->json(['error' => 'Listing not found.'], 404);
        }

        [$discount, $error] = $this->resolveDiscount(
            $validatedData['discount_code'],
            $listing,
            isset($validatedData['amount']) ? (float) $validatedData['amount'] : null
        );

        if (!$discount) {
            return response()->json(['error' => $error], 400);
        }

        return response()->json([
            'discount_id'    => $discount->id,
            'discount_value' => (float) $discount->discountvalue,
            'discount_type'  => $discount->type ?: 'percentage',
        ]);
    }

    /**
     * One rule for "Apply" at checkout and for the saved booking. Before, the booking ignored the
     * code (the customer saw a reduced total, the seller got the full price), and the check
     * accepted inactive codes, codes meant for other listings, and treated fixed amounts as %.
     *
     * @return array{0: ?Discount, 1: ?string}
     */
    private function resolveDiscount(string $code, Listing $listing, ?float $amount = null): array
    {
        $discount = Discount::where('code', trim($code))
            ->where('seller_id', $listing->user_id)
            ->first();

        if (!$discount || ($discount->status && $discount->status !== 'active')
            || in_array($discount->admin_status, ['rejected', 'suspended'], true)) {
            return [null, 'Invalid discount code.'];
        }

        // Codes for chosen listings link those listings (listings.discount_id); another listing's
        // own code can't be replaced either.
        $forChosenListings = in_array($discount->applies_to, ['product', 'specific_listings'], true);
        if (($forChosenListings && (int) $listing->discount_id !== (int) $discount->id)
            || ($listing->discount_id && (int) $listing->discount_id !== (int) $discount->id)) {
            return [null, 'Discount code not applicable to this listing.'];
        }

        if ($discount->requirements === 'purchaseamount' && $discount->purchaseamount
            && $amount !== null && $amount < (float) $discount->purchaseamount) {
            return [null, 'This code needs a minimum booking amount.'];
        }

        return [$discount, null];
    }

    /** Total after the code: a percentage (capped at 100) or a fixed amount, never below 0. */
    private function applyDiscount(float $total, Discount $discount): float
    {
        $value = (float) $discount->discountvalue;
        $discounted = ($discount->type === 'fixed')
            ? $total - $value
            : $total * (1 - min(max($value, 0), 100) / 100);

        return round(max(0, $discounted), 2);
    }

    /**
     * Statuses that keep the dates taken. Completed, canceled and rejected reservations free them.
     */
    private const BLOCKING_STATUSES = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];

    /**
     * True when another reservation of this listing overlaps [start, end).
     * Back-to-back bookings are allowed: one ending at 10:00 and the next starting at 10:00.
     */
    private function hasOverlappingReservation($listingId, Carbon $start, Carbon $end): bool
    {
        // Activities, tours, excursions, services: several customers can book the same date (a
        // group outing, not one vehicle). The company rejects or cancels a booking when it's full.
        if (\App\Support\BookingKind::onSite(Listing::whereKey($listingId)->value('category'))) {
            return false;
        }

        return Reservation::where('listing_id', $listingId)
            ->whereIn('status', self::BLOCKING_STATUSES)
            ->where('reservationstart', '<', $end->format('Y-m-d H:i:s'))
            ->where('reservationsend', '>', $start->format('Y-m-d H:i:s'))
            ->exists();
    }

    private function datesUnavailableResponse()
    {
        return response()->json([
            'message' => 'These dates are no longer available for this listing. Please choose other dates.',
            'code'    => 'dates_unavailable',
        ], 409);
    }
}

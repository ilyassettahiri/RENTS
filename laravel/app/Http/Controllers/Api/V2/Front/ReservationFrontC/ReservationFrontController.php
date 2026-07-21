<?php

namespace App\Http\Controllers\Api\V2\Front\ReservationFrontC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Carbon;
use App\Models\Listing;
use App\Models\Reservation;
use App\Models\Customer;
use App\Models\Discount;
use App\Models\User;
use App\Jobs\BroadcastReservationJob;

class ReservationFrontController extends Controller
{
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
        $reservation = Reservation::with(['listing.listingsimg', 'listing.user'])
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
                'admin_status'     => $reservation->admin_status ?? 'pending',
                'payment_method'   => $reservation->payment_method,
                'total'            => (float) $reservation->total,
                'total_paid'       => (float) $reservation->total_paid,
                'reservationstart' => $reservation->reservationstart,
                'reservationsend'   => $reservation->reservationsend,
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

        return response()->json([
            'data' => $data,
        ]);
    }


    /**
     * Fetch listing specifications for the frontend checkout drawer.
     */
    public function getCheckoutDetails(Request $request, $category, $url)
    {
        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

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
                ],
            ],
        ]);
    }

    /**
     * Create a public storefront reservation with auto-linking support for guest checkout.
     */
    public function createReservation(Request $request, $category, $url)
    {
        $validatedData = $request->validate([
            'name'             => 'required|string|max:255',
            'lastName'         => 'required|string|max:255',
            'gender'           => 'required|string|in:male,female',
            'age'              => 'required|integer|min:16|max:100',
            'nationality'      => 'required|string|max:100',
            'city'             => 'required|string|max:100',
            'fullAddress'      => 'required|string|max:255',
            'email'            => 'required|email|max:255',
            'phoneNumber'      => 'required|string|max:30',
            'payment_method'   => 'required|string|in:creditcard,ondelivery',
            'reservationstart' => 'required|date',
            'reservationsend'   => 'required|date',
        ]);

        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        $sellerId = $listing->user_id; // Vendor/Merchant ID

        // 🔍 Auto-Link Strategy:
        // 1. Check if user is currently authenticated
        // 2. Fall back to finding an existing User record with this email
        $existingUser = User::where('email', $validatedData['email'])->first();
        $resolvedUserId = Auth::id() ?? ($existingUser ? $existingUser->id : null);

        $start = Carbon::parse($validatedData['reservationstart']);
        $end = Carbon::parse($validatedData['reservationsend']);

        $reservationStart = $start->format('Y-m-d H:i:s');
        $reservationEnd   = $end->format('Y-m-d H:i:s');

        $rentalDays = $start->diffInDays($end);
        if ($rentalDays < 1) {
            $rentalDays = 1;
        }

        $totalPrice = $rentalDays * (float) $listing->price;
        $totalPaid = ($validatedData['payment_method'] === 'creditcard') ? $totalPrice : 0;

        $checkout_id = Str::random(30);
        $fullName = trim($validatedData['name'] . ' ' . $validatedData['lastName']);

        // 👥 1. Synchronize or create customer profile bound to vendor workspace (seller_id)
        $customer = Customer::updateOrCreate(
            [
                'seller_id' => $sellerId,
                'email'     => $validatedData['email'],
            ],
            [
                'user_id'     => $resolvedUserId, // 🎯 Bound to user ID (or null for new guest)
                'listing_id'  => $listing->id,
                'first_name'  => $validatedData['name'],
                'last_name'   => $validatedData['lastName'],
                'name'        => $fullName,
                'phone'       => $validatedData['phoneNumber'],
                'address'     => $validatedData['fullAddress'],
                'city'        => $validatedData['city'],
                'gender'      => $validatedData['gender'],
                'age'         => $validatedData['age'],
                'nationality' => $validatedData['nationality'],
                'status'      => 'active',
            ]
        );

        // 📝 2. Establish reservation record
        $reservation = Reservation::create([
            'seller_id'        => $sellerId,           // Multi-tenant vendor ownership key
            'customer_id'      => $customer->id,       // Relation to vendor CRM profile
            'user_id'          => $resolvedUserId,     // 🎯 Renter's account ID (or null for true guests)
            'listing_id'       => $listing->id,
            'onlinestore_id'   => $listing->onlinestore_id ?? $sellerId,

            'checkout_id'      => $checkout_id,
            'first_name'       => $validatedData['name'],
            'last_name'        => $validatedData['lastName'],
            'name'             => $fullName,
            'email'            => $validatedData['email'],
            'phone'            => $validatedData['phoneNumber'],
            'address'          => $validatedData['fullAddress'],
            'city'             => $validatedData['city'],
            'gender'           => $validatedData['gender'],
            'age'              => $validatedData['age'],
            'nationality'      => $validatedData['nationality'],
            'payment_method'   => $validatedData['payment_method'],

            'total'            => $totalPrice,
            'total_paid'       => $totalPaid,
            'status'           => 'pending',
            'admin_status'     => 'pending',

            'reservationstart' => $reservationStart,
            'reservationsend'   => $reservationEnd,
        ]);

        // 🛰️ Dispatch transaction updates asynchronously
        BroadcastReservationJob::dispatch($reservation);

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
                    'is_guest'       => is_null($resolvedUserId), // 💡 Hint for frontend to suggest account creation
                ],
            ],
        ]);
    }


    public function checkDiscount(Request $request)
    {
        $validatedData = $request->validate([
            'discount_code' => 'required|string',
            'url'           => 'required|string',
        ]);

        $listing = Listing::where('url', $validatedData['url'])->first();

        if (!$listing) {
            return response()->json(['error' => 'Listing not found.'], 404);
        }

        $discount = Discount::where('code', $validatedData['discount_code'])
            ->where('seller_id', $listing->user_id)
            ->first();

        if (!$discount) {
            return response()->json(['error' => 'Invalid discount code.'], 400);
        }

        if ($listing->discount_id && $listing->discount_id !== $discount->id) {
            return response()->json(['error' => 'Discount code not applicable to this listing.'], 400);
        }

        return response()->json([
            'discount_id'    => $discount->id,
            'discount_value' => (float) $discount->discountvalue,
        ]);
    }
}

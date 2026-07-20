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
use App\Jobs\BroadcastReservationJob;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;

class ReservationFrontController extends JsonApiController
{
    /**
     * Fetch listing specifications for the frontend checkout drawer.
     */
    public function getReservation(Request $request, $category, $url)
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
     * Create a public storefront reservation and bind it to the vendor's CRM.
     */
    public function createReservation(Request $request, $category, $url)
    {
        // 🎯 Validate tourist demographics and checkout specifications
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

        // Resolve listing record from global index
        $listing = Listing::where('category', $category)
            ->where('url', $url)
            ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        $sellerId = $listing->user_id; // Vendor/Owner ID

        // Standardize timestamps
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
                'user_id'     => $sellerId,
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

        // 📝 2. Establish reservation bound to listing, customer, and seller_id
        $reservation = Reservation::create([
            'seller_id'        => $sellerId,        // ⚡ Hardened multi-tenant isolation key
            'customer_id'      => $customer->id,    // ⚡ Relational linkage to local vendor CRM
            'user_id'          => $sellerId,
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
                ],
            ],
        ]);
    }

    /**
     * Verify promotional discount code eligibility for a specific listing.
     */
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

        // Validate discount scoped to the same seller workspace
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

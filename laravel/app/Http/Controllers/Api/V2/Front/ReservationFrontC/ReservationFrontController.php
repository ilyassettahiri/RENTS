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
    protected $category;
    protected $listingcategory;
    protected $url;
    protected $checkout_id;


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
                'id'   => $listing->id,
                'attributes' => [
                    'title'       => $listing->title,
                    'price'       => $listing->price,
                    'description' => $listing->description,
                    'picture'     => $listing->picture,
                    'category'    => $listing->category,
                    'url'         => $listing->url,
                    'city'        => $listing->city,
                    'address'     => $listing->address,

                    'created_at'  => $listing->created_at,
                    'startdate'   => $listing->startdate ?? null,
                    'enddate'     => $listing->enddate ?? null,
                ],
            ],
        ]);
    }


    public function createReservation(Request $request, $category, $url)
    {
        // 🎯 VALIDATION SYNC: Capturing tourist demographics and flexible payment types
        $validatedData = $request->validate([
            'name'             => 'required|string|max:255',
            'lastName'         => 'required|string|max:255',
            'gender'           => 'required|string|in:male,female',
            'age'              => 'required|integer|min:16|max:100',
            'nationality'      => 'required|string|max:100',
            'city'             => 'required|string|max:100', // Captures target drop-off city in Morocco
            'fullAddress'      => 'required|string|max:255', // Hotel/Riad accommodation details
            'email'            => 'required|email|max:255',
            'phoneNumber'      => 'required|string|max:30',
            'payment_method'   => 'required|string|in:creditcard,ondelivery',
            'reservationstart' => 'required|date',
            'reservationsend'   => 'required|date',
        ]);

        $this->category = $category;
        $this->url = $url;

        // Look up the vehicle/listing context inside our unified global table
        $listing = Listing::where('category', $category)
                          ->where('url', $url)
                          ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // Standardize timestamp sequences for pristine relational database engines
        $start = Carbon::parse($validatedData['reservationstart']);
        $end = Carbon::parse($validatedData['reservationsend']);

        $reservationStart = $start->format('Y-m-d H:i:s');
        $reservationEnd   = $end->format('Y-m-d H:i:s');


        $rentalDays = $start->diffInDays($end);

        // Safety check: if it's 0 days (same-day rental), count it as 1 day
        if ($rentalDays < 1) {
            $rentalDays = 1;
        }

        $totalPrice = $rentalDays * (float) $listing->price;

        $totalPaid = ($validatedData['payment_method'] === 'creditcard') ? $totalPrice : 0;

        // Generate dynamic single-use token tracking transaction reference strings
        $checkout_id = Str::random(30);

        // 📝 Establish comprehensive rental transaction parameters
        $reservation = Reservation::create([
            'listing_id'       => $listing->id,
            'checkout_id'      => $checkout_id,
            'name'             => $validatedData['name'] . ' ' . $validatedData['lastName'],
            'email'            => $validatedData['email'],
            'address'          => $validatedData['fullAddress'],
            'city'             => $validatedData['city'],
            'phone'            => $validatedData['phoneNumber'],
            'gender'           => $validatedData['gender'],
            'age'              => $validatedData['age'],
            'nationality'      => $validatedData['nationality'],
            'payment_method'   => $validatedData['payment_method'],



            'total'            => $totalPrice,
            'total_paid'       => $totalPaid,

            'status'           => 'pending',
            'user_id'          => $listing->user_id,
            'onlinestore_id'   => $listing->user_id,
            'reservationstart' => $reservationStart,
            'reservationsend'   => $reservationEnd,

        ]);

        // 👥 Build rich customer profiles to manage logistics and repeat bookings easily
        Customer::create([
            'listing_id'  => $listing->id,
            'name'        => $validatedData['name'] . ' ' . $validatedData['lastName'],
            'email'       => $validatedData['email'],
            'address'     => $validatedData['fullAddress'],
            'city'        => $validatedData['city'],
            'phone'       => $validatedData['phoneNumber'],
            'gender'      => $validatedData['gender'],
            'age'         => $validatedData['age'],
            'nationality' => $validatedData['nationality'],
            'user_id'     => $listing->user_id,

        ]);

        // 🛰️ Dispatch transaction updates asynchronously for operational routing
        BroadcastReservationJob::dispatch($reservation);

        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => $listing->id,
                'attributes' => [
                    'checkout_id' => $checkout_id,
                    'total'       => $reservation->total,
                    'total_paid'  => $reservation->total_paid,
                    'days'        => $rentalDays,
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
        $discount = Discount::where('code', $validatedData['discount_code'])->first();

        if (!$discount) {
            return response()->json(['error' => 'Invalid discount code.'], 400);
        }

        if ($listing->discount_id !== $discount->id) {
            return response()->json(['error' => 'Discount code not applicable to this listing.'], 400);
        }

        return response()->json([
            'discount_value' => $discount->discountvalue,
        ]);
    }
}

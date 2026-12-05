<?php

namespace App\Http\Controllers\Api\V2\Front\ThankYouC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use App\Models\Reservation;
use Illuminate\Support\Carbon;

class ThankYouController extends JsonApiController
{
    public function getThankYou(Request $request, $checkout_id)
    {
        // ✅ Eager-load the listing relationship for data integrity
        $reservation = Reservation::with('listing.user.onlinestore')->where('checkout_id', $checkout_id)->first();

        if (!$reservation) {
            return response()->json(['error' => 'Reservation not found'], 404);
        }

        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                'type' => $listing->category ?? 'listing',
                'id'   => $reservation->id,
                'attributes' => [
                    // 👤 Customer Profile & Logistics
                    'name'             => $reservation->name,
                    'phone'            => $reservation->phone,
                    // empty when not given (it showed made-up "Casablanca" / "Centre Ville" / "9000")
                    'city'             => $reservation->city,
                    'address'          => $reservation->address,
                    'country'          => $reservation->country ?? 'Morocco',
                    'zip'              => $reservation->zip,

                    // 🗓️ Rental Timeline Sequences
                    'reservationstart' => $reservation->reservationstart,
                    'reservationsend'   => $reservation->reservationsend,
                    'persons'          => $reservation->persons !== null ? (int) $reservation->persons : null, // number of people chosen on the site

                    // 💰 Financial Tracking & Methods
                    'payment_method'   => $reservation->payment_method,
                    'total'            => $reservation->total,
                    'total_paid'       => $reservation->total_paid,

                    // 🗺️ Dynamic Vehicle Listing Specifications
                    'title'            => $listing->title ?? 'N/A',
                    'price'            => $listing->price ?? 0,
                    'picture'          => $listing->picture ?? null,
                    'category'         => $listing->category ?? 'listing',

                    // The rental shop, so the customer can reach it right after booking
                    'seller' => ($listing && $listing->user) ? [
                        'name'    => optional($listing->user->onlinestore)->name ?: $listing->user->name,
                        'phone'   => optional($listing->user->onlinestore)->phone ?: $listing->user->phone_number,
                        'address' => (function () use ($listing) {
                            $street = trim((string) ($listing->address ?: optional($listing->user->onlinestore)->address));
                            $city = ucfirst(trim((string) ($listing->city ?: optional($listing->user->onlinestore)->city)));
                            return ($city && stripos($street, $city) === false) ? trim("{$street}, {$city}", ', ') : $street;
                        })(),
                    ] : null,
                ],
            ],
        ]);
    }
}

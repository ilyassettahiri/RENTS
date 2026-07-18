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
        $reservation = Reservation::with('listing')->where('checkout_id', $checkout_id)->first();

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
                    'city'             => $reservation->city ?? 'Casablanca',
                    'address'          => $reservation->address ?? 'Centre Ville',
                    'country'          => $reservation->country ?? 'Morocco',
                    'zip'              => $reservation->zip ?? '9000',

                    // 🗓️ Rental Timeline Sequences
                    'reservationstart' => $reservation->reservationstart,
                    'reservationsend'   => $reservation->reservationsend,

                    // 💰 Financial Tracking & Methods
                    'payment_method'   => $reservation->payment_method,
                    'total'            => $reservation->total,
                    'total_paid'       => $reservation->total_paid,

                    // 🗺️ Dynamic Vehicle Listing Specifications
                    'title'            => $listing->title ?? 'N/A',
                    'price'            => $listing->price ?? 0,
                    'picture'          => $listing->picture ?? null,
                    'category'         => $listing->category ?? 'listing',
                ],
            ],
        ]);
    }
}

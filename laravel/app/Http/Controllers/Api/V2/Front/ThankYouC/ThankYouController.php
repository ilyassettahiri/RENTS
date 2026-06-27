<?php

namespace App\Http\Controllers\Api\V2\Front\ThankYouC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Responses\ErrorResponse;
use LaravelJsonApi\Core\Responses\DataResponse;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Carbon;

use App\Enums\ItemStatus;

use Illuminate\Support\Str;




use App\Models\Listing;
use App\Models\Reservation;
use App\Models\Customer;



use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;










class ThankYouController extends JsonApiController
{





    public function getThankYou(Request $request, $checkout_id)
    {
        // ✅ Eager-load the central listing record linked to this checkout sequence
        $reservation = Reservation::with('listing')->where('checkout_id', $checkout_id)->first();

        if (!$reservation) {
            return response()->json(['error' => 'Reservation not found'], 404);
        }

        $listing = $reservation->listing;

        return response()->json([
            'data' => [
                // If you removed category from reservation, look it up dynamically via $listing->category
                'type' => $reservation->category ?? ($listing->category ?? 'listing'),
                'id' => $reservation->id,
                'attributes' => [
                    'name' => $reservation->name,
                    'startdate' => $reservation->reservationstart,
                    'enddate' => $reservation->reservationsend,

                    // Fallbacks to handle empty strings or unset profile locations cleanly
                    'city' => $reservation->city ?? 'Casablanca',
                    'address' => $reservation->address ?? 'Center Ville',
                    'country' => $reservation->country ?? 'Morocco',
                    'zip' => $reservation->zip ?? '9000',

                    // 🌍 Dynamic specs from your unified central listings table
                    'title' => $listing->title ?? 'N/A',
                    'price' => $listing->price ?? 0,
                    'picture' => $listing->picture ?? null,
                ],
            ],
        ]);
    }

}

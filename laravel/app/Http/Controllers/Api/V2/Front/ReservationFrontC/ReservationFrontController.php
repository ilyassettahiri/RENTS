<?php

namespace App\Http\Controllers\Api\V2\Front\ReservationFrontC;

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


use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Intervention\Image\Encoders\AutoEncoder;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\Encoders\GifEncoder;



use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






use App\Models\Listing;
use App\Models\Reservation;
use App\Models\Customer;


use App\Models\Discount;










use App\Models\Surf  ;







use App\Models\Camera  ;

use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;








use App\Models\Electricaltool  ;

use App\Models\Mechanicaltool  ;



use App\Jobs\BroadcastReservationJob;


use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;





use App\Events\ReservationPlaced;






class ReservationFrontController extends JsonApiController
{


    protected $category;
    protected $listingcategory;
    protected $url;
    protected $checkout_id;




    public function getReservation(Request $request, $category, $url)
    {
        // 🌍 Query the unified central listings table directly
        $listing = Listing::where('category', $category)
                          ->where('url', $url)
                          ->first();

        // Safe fallback if someone types a broken URL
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
                    'country'     => $listing->country,
                    'zip'         => $listing->zip,
                    'created_at'  => $listing->created_at,

                    // Keep these null or read from listing if you moved them there as well:
                    'startdate'   => $listing->startdate ?? null,
                    'enddate'     => $listing->enddate ?? null,
                ],
            ],
        ]);
    }





    private function generateUniqueFileName($extension)
    {
        return Str::random(40) . '.' . $extension;
    }





    public function createReservation(Request $request, $category, $url)
    {



        $validatedData = $request->validate([
            'name' => 'required|string|max:255',
            'lastName' => 'required|string|max:255',      // Add last name validation if required
            'email' => 'required|email|max:255',
            'fullAddress' => 'required|string|max:255',   // Full address validation
            'fullAddress2' => 'nullable|string|max:255',  // Optional second address field
            'zipCode' => 'required|string|max:10',        // Zip code validation
            'city' => 'required|string|max:100',          // City validation
            'phoneNumber' => 'required|string|max:20',    // Phone number validation
            'reservationstart' => 'required|date',
            'reservationsend' => 'required|date',
        ]);

        $this->category = $category;

        $this->url = $url;


        // 🌍 Look up the listing in the global central table
        $listing = Listing::where('category', $category)
                          ->where('url', $url)
                          ->first();

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }


        // Generate a unique checkout ID
        $checkout_id = Str::random(30);


         // Convert the dates to MySQL format
         $reservationStart = Carbon::parse($validatedData['reservationstart'])->format('Y-m-d H:i:s');
         $reservationEnd = Carbon::parse($validatedData['reservationsend'])->format('Y-m-d H:i:s');





         // 📝 Create the Reservation linked via listing_id
        $reservation = Reservation::create([
            'listing_id'       => $listing->id, // 🌟 Save the central foreign key reference
            'checkout_id'      => $checkout_id,
            'name'             => $validatedData['name'] . ' ' . $validatedData['lastName'],
            'email'            => $validatedData['email'],
            'address'          => $validatedData['fullAddress'],
            'zip'              => $validatedData['zipCode'],
            'city'             => $validatedData['city'],
            'phone'            => $validatedData['phoneNumber'],
            'status'           => 'pending',
            'user_id'          => $listing->user_id,
            'onlinestore_id'   => $listing->user_id,
            'reservationstart' => $reservationStart,
            'reservationsend'   => $reservationEnd,

            // Optional: keep these if you still store them, though they can be derived from the relationship!
            'url'              => $url,
            'category'         => $category,
        ]);

        // 👥 Create or track the Customer record linked via listing_id
        Customer::create([
            'listing_id' => $listing->id, // 🌟 Save the central foreign key reference
            'name'       => $validatedData['name'] . ' ' . $validatedData['lastName'],
            'email'      => $validatedData['email'],
            'address'    => $validatedData['fullAddress'],
            'zip'        => $validatedData['zipCode'],
            'city'       => $validatedData['city'],
            'phone'      => $validatedData['phoneNumber'],
            'user_id'    => $listing->user_id,

            // Optional:
            'url'        => $url,
            'category'   => $category,
        ]);

        // 🛰️ Dispatch event with the clean, streamlined reservation data
        BroadcastReservationJob::dispatch($reservation);

        return response()->json([
            'data' => [
                'type'       => $category,
                'id'         => $listing->id,
                'attributes' => [
                    'checkout_id' => $checkout_id,
                ],
            ],
        ]);









    }



    public function checkDiscount(Request $request)
    {
        // Validate the incoming request to ensure 'discount_code' and 'url' are provided
        $validatedData = $request->validate([
            'discount_code' => 'required|string',
            'url' => 'required|string',
        ]);



        // Find the listing by URL
        $listing = Listing::where('url', $validatedData['url'])->first();



        // Find the discount by code
        $discount = Discount::where('code', $validatedData['discount_code'])->first();

        // If no discount is found, return an error
        if (!$discount) {
            return response()->json(['error' => 'Invalid discount code.'], 400);
        }

        // Check if the discount is associated with the listing
        if ($listing->discount_id !== $discount->id) {
            return response()->json(['error' => 'Discount code not applicable to this listing.'], 400);
        }

        // Return the discount value
        return response()->json([
            'discount_value' => $discount->discountvalue, // Discount percentage
        ]);
    }




}

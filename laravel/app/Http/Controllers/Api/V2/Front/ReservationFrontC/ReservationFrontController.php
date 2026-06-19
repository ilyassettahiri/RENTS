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


use App\Models\Maison  ;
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











use App\Models\Surfsimg;




use App\Models\Camerasimg;

use App\Models\Toursimg;

use App\Models\Excursionsimg;




















use App\Models\Apartmentsimg;



use App\Models\Riadsimg;

use App\Models\Villasimg;

use App\Models\Activitiesimg;






use App\Models\Electricaltoolsimg;

use App\Models\Mechanicaltoolsimg;



use App\Models\Servicesimg;

use App\Models\Boatsimg;

use App\Models\Caravansimg;
use App\Models\Carsimg;

use App\Models\Motosimg;
use App\Models\Scootersimg;
use App\Models\Taxiaeroportsimg;
use App\Models\Transportationsimg;
use App\Models\Velosimg;


use App\Events\ReservationPlaced;






class ReservationFrontController extends JsonApiController
{


    protected $category;
    protected $listingcategory;
    protected $url;
    protected $checkout_id;



    public function getReservation(Request $request, $category, $url)
    {



        $this->category = $category;

        $this->url = $url;







        switch ($this->category) {






            case 'surf':



                $this->listingcategory = Surf::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);








                break;







            case 'cameras':


                $this->listingcategory = Camera::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);





                break;







            case 'tours':


                $this->listingcategory = Tour::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);






                break;






            case 'apartments':



                $this->listingcategory = Apartment::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;








            case 'riads':



                $this->listingcategory = Riad::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;






            case 'villas':



                $this->listingcategory = Villa::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;






            case 'activities':



                $this->listingcategory = Activity::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;






            case 'electrical-tools':



                $this->listingcategory = Electricaltool::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);




                break;








            case 'mechanical-tools':



                $this->listingcategory = Mechanicaltool::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;





            case 'services':


                $this->listingcategory = Service::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);




                break;





            case 'boats':


                $this->listingcategory = Boat::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;







            case 'caravans':


                $this->listingcategory = Caravan::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;





            case 'cars':


                $this->listingcategory = Car::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);




                break;






            case 'motorcycles':



                $this->listingcategory = Moto::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;





            case 'scooters':


                $this->listingcategory = Scooter::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);




                break;






            case 'airport-taxis':




                $this->listingcategory = Taxiaeroport::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);


                break;





            case 'transportation':


                $this->listingcategory = Transportation::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);




                break;







            case 'bicycles':



                $this->listingcategory = Velo::where('url', $url)->first();





                return response()->json([
                    'data' => [
                        'type' => $this->category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'title' => $this->listingcategory->title,
                            'price' => $this->listingcategory->price,
                            'description' => $this->listingcategory->description,
                            'startdate' => $this->listingcategory->startdate,
                            'enddate' => $this->listingcategory->enddate,
                            'address' => $this->listingcategory->address,
                            'city' => $this->listingcategory->city,
                            'country' => $this->listingcategory->country,
                            'zip' => $this->listingcategory->zip,
                            'category' => $this->category,
                            'picture' => $this->listingcategory->picture,
                            'url' => $this->url,
                            'created_ad' => $this->listingcategory->created_ad,





                        ],
                    ],
                ]);



                break;






            default:
                // Default code
                break;
        }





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





        // Generate a unique checkout ID
        $checkout_id = Str::random(30);


         // Convert the dates to MySQL format
         $reservationStart = Carbon::parse($validatedData['reservationstart'])->format('Y-m-d H:i:s');
         $reservationEnd = Carbon::parse($validatedData['reservationsend'])->format('Y-m-d H:i:s');


         $storedPaths = [];

        if ($request->hasFile('files')) {
            $files = $request->file('files');

            foreach ($files as $file) {
                try {
                    // Generate a unique file name
                    $fileName = $this->generateUniqueFileName($file->getClientOriginalExtension());

                    $relativePath = 'cvfiles/' . $fileName;

                    // Define the storage path in the CDN
                    $cdnPath = 'storage/' . $relativePath;


                    // Upload the file to the CDN
                    Storage::disk('spaces')->put($cdnPath, file_get_contents($file->getRealPath()), 'public');

                    $storedPaths[] = $relativePath;

                } catch (\Exception $e) {
                    Log::error('File upload to CDN failed.', ['error' => $e->getMessage()]);
                }
            }
        }







        switch ($this->category) {






                    case 'surf':


                        $this->listingcategory = Surf::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'surf_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'surf_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);

                BroadcastReservationJob::dispatch($reservation);




                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;









                    case 'cameras':


                        $this->listingcategory = Camera::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'camera_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'camera_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);





                        break;







                    case 'tours':


                        $this->listingcategory = Tour::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'tour_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'tour_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);

                BroadcastReservationJob::dispatch($reservation);




                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;







                    case 'apartments':


                        $this->listingcategory = Apartment::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'apartment_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'apartment_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;






                    case 'riads':


                        $this->listingcategory = Riad::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'riad_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'riad_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);



                BroadcastReservationJob::dispatch($reservation);


                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;







                    case 'villas':


                        $this->listingcategory = Villa::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'villa_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'villa_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);

                BroadcastReservationJob::dispatch($reservation);




                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;






                    case 'activities':


                        $this->listingcategory = Activity::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'activity_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'activity_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;







                    case 'electrical-tools':


                        $this->listingcategory = Electricaltool::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'electricaltool_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'electricaltool_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);







                        break;








                    case 'mechanical-tools':


                        $this->listingcategory = Mechanicaltool::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'mechanicaltool_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'mechanicaltool_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;








                    case 'services':


                        $this->listingcategory = Service::where('url', $url)->first();


                        $reservation = Reservation::create([

                            'checkout_id' =>$checkout_id,
                            'name' => $validatedData['name'],
                            'email' => $validatedData['email'],
                            'address' => $validatedData['fullAddress'],
                            'zip' => $validatedData['zipCode'],
                            'city' => $validatedData['city'],
                            'phone' => $validatedData['phoneNumber'],
                            'url' =>$this->url ,
                            'category' =>$this->category ,
                            'service_id' =>$this->listingcategory->id,
                            'user_id'=> $this->listingcategory->user_id,

                            'onlinestore_id'=> $this->listingcategory->user_id,


                            'status' => "pending",


                            'listings_thumb' =>$this->listingcategory->picture ,
                            'listings_title' =>$this->listingcategory->title ,
                            'listings_price' =>$this->listingcategory->price ,

                            'reservationstart' => $reservationStart,
                            'reservationsend' => $reservationEnd,


                        ]);

                        Customer::create([
                            'name' => $validatedData['name'],
                            'email' => $validatedData['email'],
                            'address' => $validatedData['fullAddress'],
                            'zip' => $validatedData['zipCode'],
                            'city' => $validatedData['city'],
                            'phone' => $validatedData['phoneNumber'],
                            'url' =>$this->url ,
                            'category' =>$this->category ,
                            'service_id' =>$this->listingcategory->id,
                            'user_id'=> $this->listingcategory->user_id,
                            'listings_thumb' =>$this->listingcategory->picture ,
                            'listings_title' =>$this->listingcategory->title ,
                            'listings_price' =>$this->listingcategory->price ,


                        ]);

                        BroadcastReservationJob::dispatch($reservation);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $this->listingcategory->id,
                                'attributes' => [
                                    'checkout_id' => $checkout_id,






                                ],
                            ],
                        ]);






                        break;








                    case 'boats':


                        $this->listingcategory = Boat::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'boat_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'boat_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);





                        break;







                    case 'caravans':


                        $this->listingcategory = Caravan::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'caravan_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'caravan_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);





                        break;





                    case 'cars':


                        $this->listingcategory = Car::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'car_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'car_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;





                    case 'motorcycles':


                        $this->listingcategory = Moto::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'moto_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'moto_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;





                    case 'scooters':


                        $this->listingcategory = Scooter::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'scooter_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'scooter_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;






                    case 'airport-taxis':


                        $this->listingcategory = Taxiaeroport::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'taxiaeroport_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'taxiaeroport_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);

                BroadcastReservationJob::dispatch($reservation);




                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;





                    case 'transportation':


                        $this->listingcategory = Transportation::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'transportation_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'transportation_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);



                BroadcastReservationJob::dispatch($reservation);


                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;







                    case 'bicycles':


                        $this->listingcategory = Velo::where('url', $url)->first();


                $reservation = Reservation::create([

                    'checkout_id' =>$checkout_id,
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'velo_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,

                    'onlinestore_id'=> $this->listingcategory->user_id,


                    'status' => "pending",


                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,

                    'reservationstart' => $reservationStart,
                    'reservationsend' => $reservationEnd,


                ]);

                Customer::create([
                    'name' => $validatedData['name'],
                    'email' => $validatedData['email'],
                    'address' => $validatedData['fullAddress'],
                    'zip' => $validatedData['zipCode'],
                    'city' => $validatedData['city'],
                    'phone' => $validatedData['phoneNumber'],
                    'url' =>$this->url ,
                    'category' =>$this->category ,
                    'velo_id' =>$this->listingcategory->id,
                    'user_id'=> $this->listingcategory->user_id,
                    'listings_thumb' =>$this->listingcategory->picture ,
                    'listings_title' =>$this->listingcategory->title ,
                    'listings_price' =>$this->listingcategory->price ,


                ]);


                BroadcastReservationJob::dispatch($reservation);



                return response()->json([
                    'data' => [
                        'type' => $category,
                        'id' => $this->listingcategory->id,
                        'attributes' => [
                            'checkout_id' => $checkout_id,






                        ],
                    ],
                ]);






                        break;






                    default:
                        // Default code
                        break;
        }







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

<?php

namespace App\Http\Controllers\Api\V2\Admin\ListingC;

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

use App\Models\Onlinestore;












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














use App\Models\Listingsimg;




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




class ListingController extends JsonApiController
{




    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $listings = Listing::where('user_id', $user->id)->orderBy('created_at', 'desc')->get();

        $getJobOrServiceType = function ($listing) {
            if ($listing->category === 'services') {
                $service = Service::where('url', $listing->url)->first();
                return $service ? $service->type_service : null;
            } elseif ($listing->category === 'activities') {
                $activitie = Activity::where('url', $listing->url)->first();
                return $activitie ? $activitie->type : null;
            } elseif ($listing->category === 'tours') {
                $tour = Tour::where('url', $listing->url)->first();
                return $tour ? $tour->type : null;
            } elseif ($listing->category === 'excursions') {
                $excursion = Excursion::where('url', $listing->url)->first();
                return $excursion ? $excursion->type : null;
            }


            return null; // Return null if not jobs or services
        };

        // Ensure JSON:API compliance
        return response()->json([
            'data' => $listings->map(function ($listing) use ($user, $getJobOrServiceType) {
                $jobtype = $getJobOrServiceType($listing);


                return [
                    'type' => 'listings',
                    'id' => $listing->id,
                    'attributes' => [
                        'category' => $listing->category,
                        'url' => $listing->url,
                        'id' => $listing->id,
                        'title' => $listing->title,
                        'city' => $listing->city,

                        'price' => $listing->price,
                        'status' => $listing->status,
                        'picture' => $listing->picture,
                        'user_id' => $listing->user_id,
                        'created_at' => $listing->created_at,
                        'updated_at' => $listing->updated_at,
                        'jobtype' => $jobtype,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $user->id,
                            ],
                        ],
                    ],
                ];
            }),
        ]);
    }



    private function generateUrl($title)
    {
        // Convert to lowercase and preserve accented characters
        $title = mb_strtolower($title, 'UTF-8');

        // Replace special characters with hyphens, keep accented characters
        $title = preg_replace('/[^a-z0-9\p{L}\s-]/u', '-', $title);

        // Replace spaces with hyphens
        $title = preg_replace('/\s+/', '-', $title);

        // Replace multiple hyphens with a single hyphen
        $title = preg_replace('/-+/', '-', $title);

        // Trim leading or trailing hyphens
        $url = trim($title, '-');

        // Append a unique number to ensure uniqueness
        $uniqueNumber = rand(1000, 9999);
        $url .= '-' . $uniqueNumber;

        return $url;
    }



    function generateUniqueFileName($category, $extension = 'webp', $city )
    {

        $uniqueId = uniqid();

        return $category . '-for-rent-in-' . $city . '_' . $uniqueId . '.' . $extension;


    }




    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        $userstore = Onlinestore::where('user_id', $user->id)->first();

        $onlinestore_id = $userstore ? $userstore->id : 0;

        // Validate the request
        $request->validate([
            'data.attributes.category' => 'required|string',
            'data.attributes.title' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.images.*' => 'sometimes|image|max:6000000', // Validate images if present
        ]);



        // Initialize an array to hold the image paths
            $imagePathslarge = [];
            $imagePathssmall = [];

            $imagePathsxlarge = [];

            $thumb = null;



            $category = $request->input('data.attributes.category');
            $city = strtolower($request->input('data.attributes.city'));

            /*$manager = new ImageManager(new Driver());

            if ($request->hasFile('data.attributes.images')) {
                $files = $request->file('data.attributes.images');

                foreach ($files as $index => $file) {
                    try {


                        $imagelarge = $manager->read($file->getRealPath());

                        $imagexlarge = $manager->read($file->getRealPath());


                        $imagesmall = $manager->read($file->getRealPath());




                        $imagelarge->scaleDown(width: 700);

                        $imagexlarge->scaleDown(width: 1500);


                        $imagesmall->scaleDown(width: 500);





                        $fileNamelarge = $this->generateUniqueFileName($category,'webp',$city);

                        $fileNamesmall = str_replace('.webp', 'small.webp', $fileNamelarge);

                        $fileNamexlarge = str_replace('.webp', 'xl.webp', $fileNamelarge);




                        $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 90));

                        $encodedImagexlarge = $imagexlarge->encode(new WebpEncoder(quality: 90));


                        $encodedImagesmall = $imagesmall->encode(new WebpEncoder(quality: 90));




                        $encodedImagelarge->save($fileNamelarge);

                        $encodedImagexlarge->save($fileNamexlarge);


                        $encodedImagesmall->save($fileNamesmall);




                        $filePathlarge = Storage::disk('spaces')->put( 'storage/listinglarge/' . $category . '/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');

                        $filePathxlarge = Storage::disk('spaces')->put( 'storage/listingxlarge/' . $category . '/' . $fileNamexlarge, file_get_contents($fileNamexlarge), 'public');


                        $filePathsmall = Storage::disk('spaces')->put( 'storage/listingsmall/' . $category . '/' . $fileNamesmall, file_get_contents($fileNamesmall), 'public');




                        $imagePathslarge[] = $category . '/' . $fileNamelarge;


                        $imagePathsxlarge[] = $category . '/' . $fileNamexlarge;

                        $relativePathsmall = $category . '/' . $fileNamesmall;
                        $imagePathssmall[] = $relativePathsmall;


                        if ($index === 0) {
                            $thumb = $relativePathsmall;
                        }

                    } catch (\Exception $e) {
                        Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                    }
                }
            }*/






            if ($request->hasFile('data.attributes.images')) {
                $files = $request->file('data.attributes.images');

                foreach ($files as $index => $file) {
                    $filePath = Storage::disk('public')->put('images', $file);
                    $relativePath = '/' . $filePath; // Prepend '/' to make it a relative path
                    $imagePathslarge[] = $relativePath;
                    $imagePathssmall[] = $relativePath;
                    $imagePathsxlarge[] = $relativePath;

                    if ($index === 0) {
                        $thumb = $relativePath;
                    }
                }
            }






        $description = $request->input('data.attributes.description');
        $title = $request->input('data.attributes.title');
        $seo = $request->input('data.attributes.seo');
        $address = $request->input('data.attributes.address');




        $country = $request->input('data.attributes.country');
        $zip = $request->input('data.attributes.zip');

        $currency = $request->input('data.attributes.currency');

        $per = $request->input('data.attributes.per');

        // QA fields
        $questiona   = $request->input('data.attributes.questiona');
        $answera     = $request->input('data.attributes.answera');

        $questionb   = $request->input('data.attributes.questionb');
        $answerb     = $request->input('data.attributes.answerb');

        $questionc   = $request->input('data.attributes.questionc');
        $answerc     = $request->input('data.attributes.answerc');

        // Policy fields
        $policiea    = $request->input('data.attributes.policiea');
        $policieb    = $request->input('data.attributes.policieb');
        $policiec    = $request->input('data.attributes.policiec');
        $policied    = $request->input('data.attributes.policied');

        // Highlight fields
        $detaila = $request->input('data.attributes.detaila');
        $answerdetaila  = $request->input('data.attributes.answerdetaila');

        $detailb = $request->input('data.attributes.detailb');
        $answerdetailb  = $request->input('data.attributes.answerdetailb');

        $detailc = $request->input('data.attributes.detailc');
        $answerdetailc  = $request->input('data.attributes.answerdetailc');



        // Itinerary fields
        $day1title = $request->input('data.attributes.day1title');
        $day1desc  = $request->input('data.attributes.day1desc');

        $day2title = $request->input('data.attributes.day2title');
        $day2desc  = $request->input('data.attributes.day2desc');

        $day3title = $request->input('data.attributes.day3title');
        $day3desc  = $request->input('data.attributes.day3desc');

        $day4title = $request->input('data.attributes.day4title');
        $day4desc  = $request->input('data.attributes.day4desc');

        $day5title = $request->input('data.attributes.day5title');
        $day5desc  = $request->input('data.attributes.day5desc');

        $day6title = $request->input('data.attributes.day6title');
        $day6desc  = $request->input('data.attributes.day6desc');

        $day7title = $request->input('data.attributes.day7title');
        $day7desc  = $request->input('data.attributes.day7desc');



        $startdate = $request->input('data.attributes.startdate');
        $enddate = $request->input('data.attributes.enddate');
        $price = $request->input('data.attributes.price');
        $phone = preg_replace('/\D/', '', $request->input('data.attributes.phone'));

        $url = $this->generateUrl($title);







        switch ($category) {














            case 'surf':


                $surfsData = $request->input('data.attributes.surfs');



                                $surf = new Surf();
                                $surf->user_id = $user->id;
                                $surf->onlinestore_id = $onlinestore_id;

                                $surf->title = $title;
                                $surf->meta_description = $seo;
                                $surf->price = $price;
                                $surf->currency = $currency;
                                $surf->per = $per;

                                $surf->phone = $phone;

                                $surf->address = $address;
                                $surf->city = $city;
                                $surf->country = $country;
                                $surf->zip = $zip;
                                $surf->description = $description;
                                $surf->url = $url;
                                $surf->picture = $thumb;
                                $surf->startdate  = $startdate ;
                                $surf->enddate = $enddate;

                                                // QA fields
                                $surf->questiona   = $questiona;
                                $surf->answera     = $answera;

                                $surf->questionb   = $questionb;
                                $surf->answerb     = $answerb;

                                $surf->questionc   = $questionc;
                                $surf->answerc     = $answerc;

                                // Policy fields
                                $surf->policiea    = $policiea;
                                $surf->policieb    = $policieb;
                                $surf->policiec    = $policiec;
                                $surf->policied    = $policied;

                                // Storing additional data from surfsData
                                $surf->surf_category = $surfsData['surfCategory'] ?? null;
                                $surf->board_types = $surfsData['surfTypes'] ?? null;
                                $surf->board_size = $surfsData['surfingSize'] ?? null;
                                $surf->wetsuits = is_array($surfsData['surfWetsuits']) ? implode(', ', $surfsData['surfWetsuits']) : $surfsData['surfWetsuits'];
                                $surf->surf_other = is_array($surfsData['surfOther']) ? implode(', ', $surfsData['surfOther']) : $surfsData['surfOther'];


                                $surf->more_details = is_array($surfsData['moreDetails']) ? implode(', ', $surfsData['moreDetails']) : $surfsData['moreDetails'];



                                $surf->save();


                                $listing = $surf->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $surfsimg = new Surfsimg();
                                    $surfsimg->surf_id = $surf->id;
                                    $surfsimg->picture = $largePath;
                                    $surfsimg->picturesmall = $smallPath;
                                    $surfsimg->picturesxlarge = $xlargePath;
                                    $surfsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $surfsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();


                                }





                break;







            case 'cameras':


                $camerasData = $request->input('data.attributes.cameras');




                                $camera = new Camera();
                                $camera->user_id = $user->id;
                                $camera->onlinestore_id = $onlinestore_id;

                                $camera->title = $title;
                                $camera->meta_description = $seo;
                                $camera->price = $price;
                                $camera->currency = $currency;

                                $camera->per = $per;

                                $camera->phone = $phone;

                                $camera->address = $address;
                                $camera->city = $city;
                                $camera->country = $country;
                                $camera->zip = $zip;
                                $camera->description = $description;
                                $camera->url = $url;
                                $camera->picture = $thumb;
                                $camera->startdate  = $startdate ;
                                $camera->enddate = $enddate;

                                                // QA fields
                                $camera->questiona   = $questiona;
                                $camera->answera     = $answera;

                                $camera->questionb   = $questionb;
                                $camera->answerb     = $answerb;

                                $camera->questionc   = $questionc;
                                $camera->answerc     = $answerc;

                                // Policy fields
                                $camera->policiea    = $policiea;
                                $camera->policieb    = $policieb;
                                $camera->policiec    = $policiec;
                                $camera->policied    = $policied;

                                // Storing additional data from camerasData
                                $camera->photo_size = $camerasData['photoSize'] ?? null;
                                $camera->sensor_size = $camerasData['sensorSize'] ?? null;
                                $camera->image_stabilization = $camerasData['imageStabilization'] ?? null;
                                $camera->shutter_speed = $camerasData['shutterSpeed'] ?? null;
                                $camera->exposure_control = $camerasData['exposureControl'] ?? null;
                                $camera->image_resolution = $camerasData['imageResolution'] ?? null;
                                $camera->condition = $camerasData['condition'] ?? null;
                                $camera->connectivity = is_array($camerasData['connectivity']) ? implode(', ', $camerasData['connectivity']) : $camerasData['connectivity'];
                                $camera->memory = $camerasData['memory'] ?? null;
                                $camera->lens = $camerasData['lens'] ?? null;


                                $camera->more_details = is_array($camerasData['moreDetails']) ? implode(', ', $camerasData['moreDetails']) : $camerasData['moreDetails'];



                                $camera->save();



                                $listing = $camera->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $camerasimg = new Camerasimg();
                                    $camerasimg->camera_id = $camera->id;
                                    $camerasimg->picture = $largePath;
                                    $camerasimg->picturesmall = $smallPath;
                                    $camerasimg->picturesxlarge = $xlargePath;
                                    $camerasimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $camerasimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;









            case 'tours':


                $toursData = $request->input('data.attributes.tours');

                                $tour = new Tour();
                                $tour->user_id = $user->id;
                                $tour->onlinestore_id = $onlinestore_id;

                                $tour->title = $title;
                                $tour->meta_description = $seo;
                                $tour->price = $price;
                                $tour->currency = $currency;

                                $tour->per = $per;


                                $tour->phone = $phone;

                                $tour->address = $address;
                                $tour->city = $city;
                                $tour->country = $country;
                                $tour->zip = $zip;
                                $tour->description = $description;
                                $tour->url = $url;
                                $tour->picture = $thumb;
                                $tour->startdate  = $startdate ;
                                $tour->enddate = $enddate;


                                                                                // QA fields
                                $tour->questiona   = $questiona;
                                $tour->answera     = $answera;

                                $tour->questionb   = $questionb;
                                $tour->answerb     = $answerb;

                                $tour->questionc   = $questionc;
                                $tour->answerc     = $answerc;

                                // Policy fields
                                $tour->policiea    = $policiea;
                                $tour->policieb    = $policieb;
                                $tour->policiec    = $policiec;
                                $tour->policied    = $policied;

                                // Itinerary fields
                                $tour->detaila = $day1title;
                                $tour->answerdetaila  = $day1desc;

                                $tour->detailb = $day2title;
                                $tour->answerdetailb  = $day2desc;

                                $tour->detailc = $day3title;
                                $tour->answerdetailc  = $day3desc;

                                $tour->detaild = $day4title;
                                $tour->answerdetaild  = $day4desc;

                                $tour->detaile = $day5title;
                                $tour->answerdetaile  = $day5desc;

                                $tour->detailf = $day6title;
                                $tour->answerdetailf  = $day6desc;

                                $tour->detailg = $day7title;
                                $tour->answerdetailg  = $day7desc;


                                // Storing additional data from toursData
                                $tour->duration = $toursData['duration'] ?? null;
                                $tour->pickup = $toursData['departure'] ?? null;
                                $tour->type = $toursData['type'] ?? null;
                                $tour->not_included = $toursData['includes'] ?? null;
                                $tour->cancellation = $toursData['cancellation'] ?? null;

                                $tour->language = is_array($toursData['language']) ? implode(', ', $toursData['language']) : $toursData['language'];
                                $tour->bring = is_array($toursData['bring']) ? implode(', ', $toursData['bring']) : $toursData['bring'];



                                $tour->more_details = is_array($toursData['moreDetails']) ? implode(', ', $toursData['moreDetails']) : $toursData['moreDetails'];


                                $tour->save();



                                $listing = $tour->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $toursimg = new Toursimg();
                                    $toursimg->tour_id = $tour->id;
                                    $toursimg->picture = $largePath;
                                    $toursimg->picturesmall = $smallPath;
                                    $toursimg->picturesxlarge = $xlargePath;
                                    $toursimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $toursimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }





                break;







            case 'apartments':


                $apartmentsData = $request->input('data.attributes.apartments');



                                $apartment = new Apartment();
                                $apartment->user_id = $user->id;
                                $apartment->onlinestore_id = $onlinestore_id;

                                $apartment->title = $title;
                                $apartment->meta_description = $seo;
                                $apartment->price = $price;
                                $apartment->currency = $currency;

                                $apartment->per = $per;

                                $apartment->phone = $phone;

                                $apartment->address = $address;
                                $apartment->city = $city;
                                $apartment->country = $country;
                                $apartment->zip = $zip;
                                $apartment->description = $description;
                                $apartment->url = $url;
                                $apartment->picture = $thumb;
                                $apartment->startdate  = $startdate ;
                                $apartment->enddate = $enddate;

                                                                                // QA fields
                                $apartment->questiona   = $questiona;
                                $apartment->answera     = $answera;

                                $apartment->questionb   = $questionb;
                                $apartment->answerb     = $answerb;

                                $apartment->questionc   = $questionc;
                                $apartment->answerc     = $answerc;

                                // Policy fields
                                $apartment->policiea    = $policiea;
                                $apartment->policieb    = $policieb;
                                $apartment->policiec    = $policiec;
                                $apartment->policied    = $policied;



                                                                // Storing additional data from apartmentsData



                                $apartment->rooms = $apartmentsData['rooms'] ?? null;
                                $apartment->surface = $apartmentsData['surface'] ?? null;

                                $apartment->living_rooms = $apartmentsData['livingRooms'] ?? null;
                                $apartment->bathrooms = $apartmentsData['bathrooms'] ?? null;
                                $apartment->bedrooms = $apartmentsData['bedrooms'] ?? null;
                                $apartment->security_system = is_array($apartmentsData['securitySystem']) ? implode(', ', $apartmentsData['securitySystem']) : $apartmentsData['securitySystem'];
                                $apartment->equipped_kitchen = is_array($apartmentsData['kitchen']) ? implode(', ', $apartmentsData['kitchen']) : $apartmentsData['kitchen'];
                                $apartment->service = is_array($apartmentsData['service']) ? implode(', ', $apartmentsData['service']) : $apartmentsData['service'];
                                $apartment->facilities = is_array($apartmentsData['facilities']) ? implode(', ', $apartmentsData['facilities']) : $apartmentsData['facilities'];


                                $apartment->more_details = is_array($apartmentsData['moreDetails']) ? implode(', ', $apartmentsData['moreDetails']) : $apartmentsData['moreDetails'];



                                $apartment->save();



                                $listing = $apartment->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $apartmentsimg = new Apartmentsimg();
                                    $apartmentsimg->apartment_id = $apartment->id;
                                    $apartmentsimg->picture = $largePath;
                                    $apartmentsimg->picturesmall = $smallPath;
                                    $apartmentsimg->picturesxlarge = $xlargePath;
                                    $apartmentsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $apartmentsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }





                break;






            case 'riads':




                $riadsData = $request->input('data.attributes.riads');


                                $riad = new Riad();
                                $riad->user_id = $user->id;
                                $riad->onlinestore_id = $onlinestore_id;

                                $riad->title = $title;
                                $riad->meta_description = $seo;
                                $riad->price = $price;
                                $riad->currency = $currency;
                                $riad->per = $per;
                                $riad->phone = $phone;

                                $riad->address = $address;
                                $riad->city = $city;
                                $riad->country = $country;
                                $riad->zip = $zip;
                                $riad->description = $description;
                                $riad->url = $url;
                                $riad->picture = $thumb;
                                $riad->startdate  = $startdate ;
                                $riad->enddate = $enddate;


                                                                                // QA fields
                                $riad->questiona   = $questiona;
                                $riad->answera     = $answera;

                                $riad->questionb   = $questionb;
                                $riad->answerb     = $answerb;

                                $riad->questionc   = $questionc;
                                $riad->answerc     = $answerc;

                                // Policy fields
                                $riad->policiea    = $policiea;
                                $riad->policieb    = $policieb;
                                $riad->policiec    = $policiec;
                                $riad->policied    = $policied;


                                // Storing additional data from riadsData
                                $riad->entire_home = $riadsData['entire_home'] ?? null;
                                $riad->doorkeeper = $riadsData['doorkeeper'] ?? null;
                                $riad->security_system = is_array($riadsData['securitySystem']) ? implode(', ', $riadsData['securitySystem']) : $riadsData['securitySystem'];
                                $riad->equipped_kitchen = $riadsData['equipped_kitchen'] ?? null;






                                $riad->pool = $riadsData['pool'] ?? null;
                                $riad->rooms = $riadsData['rooms'] ?? null;
                                $riad->living_rooms = $riadsData['livingRooms'] ?? null;
                                $riad->surface = $riadsData['surface'] ?? null;

                                $riad->bedrooms = $riadsData['bedrooms'] ?? null;
                                $riad->bathrooms = $riadsData['bathrooms'] ?? null;
                                $riad->garden = $riadsData['garden'] ?? null;
















                                $riad->more_details = is_array($riadsData['moreDetails']) ? implode(', ', $riadsData['moreDetails']) : $riadsData['moreDetails'];



                                $riad->save();



                                $listing = $riad->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $riadsimg = new Riadsimg();
                                    $riadsimg->riad_id = $riad->id;
                                    $riadsimg->picture = $largePath;
                                    $riadsimg->picturesmall = $smallPath;
                                    $riadsimg->picturesxlarge = $xlargePath;
                                    $riadsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $riadsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }





                break;






            case 'villas':




                $villasData = $request->input('data.attributes.villas');

                                $villa = new Villa();
                                $villa->user_id = $user->id;
                                $villa->onlinestore_id = $onlinestore_id;

                                $villa->title = $title;
                                $villa->meta_description = $seo;
                                $villa->price = $price;
                                $villa->currency = $currency;
                                $villa->per = $per;
                                $villa->phone = $phone;

                                $villa->address = $address;
                                $villa->city = $city;
                                $villa->country = $country;
                                $villa->zip = $zip;
                                $villa->description = $description;
                                $villa->url = $url;
                                $villa->picture = $thumb;
                                $villa->startdate  = $startdate ;
                                $villa->enddate = $enddate;


                                                                                // QA fields
                                $villa->questiona   = $questiona;
                                $villa->answera     = $answera;

                                $villa->questionb   = $questionb;
                                $villa->answerb     = $answerb;

                                $villa->questionc   = $questionc;
                                $villa->answerc     = $answerc;

                                // Policy fields
                                $villa->policiea    = $policiea;
                                $villa->policieb    = $policieb;
                                $villa->policiec    = $policiec;
                                $villa->policied    = $policied;



                                $villa->rooms = $villasData['rooms'] ?? null;

                                $villa->surface = $villasData['surface'] ?? null;


                                $villa->living_rooms = $villasData['livingRooms'] ?? null;
                                $villa->bedrooms = $villasData['bedrooms'] ?? null;
                                $villa->bathrooms = $villasData['bathrooms'] ?? null;
                                $villa->view = $villasData['view'] ?? null;
                                $villa->security_system = is_array($villasData['securitySystem']) ? implode(', ', $villasData['securitySystem']) : $villasData['securitySystem'];
                                $villa->facilities = is_array($villasData['facilities']) ? implode(', ', $villasData['facilities']) : $villasData['facilities'];
                                $villa->amenities = is_array($villasData['amenities']) ? implode(', ', $villasData['amenities']) : $villasData['amenities'];
                                $villa->services = is_array($villasData['services']) ? implode(', ', $villasData['services']) : $villasData['services'];

                                $villa->more_details = is_array($villasData['moreDetails']) ? implode(', ', $villasData['moreDetails']) : $villasData['moreDetails'];



                                $villa->save();



                                $listing = $villa->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $villasimg = new Villasimg();
                                    $villasimg->villa_id = $villa->id;
                                    $villasimg->picture = $largePath;
                                    $villasimg->picturesmall = $smallPath;
                                    $villasimg->picturesxlarge = $xlargePath;
                                    $villasimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $villasimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }





                break;






            case 'activities':



                $activitiesData = $request->input('data.attributes.activities');


                                $activity = new Activity();
                                $activity->user_id = $user->id;
                                $activity->onlinestore_id = $onlinestore_id;

                                $activity->title = $title;
                                $activity->meta_description = $seo;
                                $activity->price = $price;
                                $activity->currency = $currency;
                                $activity->per = $per;
                                $activity->phone = $phone;

                                $activity->address = $address;
                                $activity->city = $city;
                                $activity->country = $country;
                                $activity->zip = $zip;
                                $activity->description = $description;
                                $activity->url = $url;
                                $activity->picture = $thumb;
                                $activity->startdate  = $startdate ;
                                $activity->enddate = $enddate;


                                                                                // QA fields
                                $activity->questiona   = $questiona;
                                $activity->answera     = $answera;

                                $activity->questionb   = $questionb;
                                $activity->answerb     = $answerb;

                                $activity->questionc   = $questionc;
                                $activity->answerc     = $answerc;

                                // Policy fields
                                $activity->policiea    = $policiea;
                                $activity->policieb    = $policieb;
                                $activity->policiec    = $policiec;
                                $activity->policied    = $policied;

                                // Highlight fields
                                $activity->detaila = $detaila;
                                $activity->answerdetaila  = $answerdetaila;

                                $activity->detailb = $detailb;
                                $activity->answerdetailb  = $answerdetailb;

                                $activity->detailc = $detailc;
                                $activity->answerdetailc  = $answerdetailc;





                                $activity->type = $activitiesData['type'] ?? null;
                                $activity->equipment = is_array($activitiesData['equipment']) ? implode(', ', $activitiesData['equipment']) : $activitiesData['equipment'];
                                $activity->age_requirement = $activitiesData['ageRequirement'] ?? null;
                                $activity->duration = $activitiesData['duration'] ?? null;



                                $activity->language = is_array($activitiesData['language']) ? implode(', ', $activitiesData['language']) : $activitiesData['language'];

                                $activity->cancellation = $activitiesData['cancellation'] ?? null;
                                $activity->safety_equipment = is_array($activitiesData['safetyEquipment']) ? implode(', ', $activitiesData['safetyEquipment']) : $activitiesData['safetyEquipment'];
                                $activity->monitor = $activitiesData['monitor'] ?? null;

                                $activity->more_details = is_array($activitiesData['moreDetails']) ? implode(', ', $activitiesData['moreDetails']) : $activitiesData['moreDetails'];



                                $activity->save();


                                $listing = $activity->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $activitiesimg = new Activitiesimg();
                                    $activitiesimg->activity_id = $activity->id;
                                    $activitiesimg->picture = $largePath;
                                    $activitiesimg->picturesmall = $smallPath;
                                    $activitiesimg->picturesxlarge = $xlargePath;
                                    $activitiesimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $activitiesimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }





                break;





            case 'electrical-tools':




                $electricaltoolsData = $request->input('data.attributes.electricaltools');



                                $electricaltool = new Electricaltool();
                                $electricaltool->user_id = $user->id;
                                $electricaltool->onlinestore_id = $onlinestore_id;

                                $electricaltool->title = $title;
                                $electricaltool->meta_description = $seo;
                                $electricaltool->price = $price;
                                $electricaltool->currency = $currency;
                                $electricaltool->per = $per;
                                $electricaltool->phone = $phone;

                                $electricaltool->address = $address;
                                $electricaltool->city = $city;
                                $electricaltool->country = $country;
                                $electricaltool->zip = $zip;
                                $electricaltool->description = $description;
                                $electricaltool->url = $url;
                                $electricaltool->picture = $thumb;
                                $electricaltool->startdate  = $startdate ;
                                $electricaltool->enddate = $enddate;


                                                                                // QA fields
                                $electricaltool->questiona   = $questiona;
                                $electricaltool->answera     = $answera;

                                $electricaltool->questionb   = $questionb;
                                $electricaltool->answerb     = $answerb;

                                $electricaltool->questionc   = $questionc;
                                $electricaltool->answerc     = $answerc;

                                // Policy fields
                                $electricaltool->policiea    = $policiea;
                                $electricaltool->policieb    = $policieb;
                                $electricaltool->policiec    = $policiec;
                                $electricaltool->policied    = $policied;


                                // Storing additional data from electricaltoolsData
                                $electricaltool->tool_type = $electricaltoolsData['toolType'] ?? null;
                                $electricaltool->condition = $electricaltoolsData['condition'] ?? null;
                                $electricaltool->voltage = $electricaltoolsData['voltage'] ?? null;
                                $electricaltool->amperage = is_array($electricaltoolsData['amperage']) ? implode(', ', $electricaltoolsData['amperage']) : $electricaltoolsData['amperage'];
                                $electricaltool->cord_length = is_array($electricaltoolsData['cordLength']) ? implode(', ', $electricaltoolsData['cordLength']) : $electricaltoolsData['cordLength'];
                                $electricaltool->battery_life = is_array($electricaltoolsData['batteryLife']) ? implode(', ', $electricaltoolsData['batteryLife']) : $electricaltoolsData['batteryLife'];
                                $electricaltool->display = $electricaltoolsData['display'] ?? null;
                                $electricaltool->frequency = $electricaltoolsData['frequency'] ?? null;
                                $electricaltool->temperature = is_array($electricaltoolsData['temperature']) ? implode(', ', $electricaltoolsData['temperature']) : $electricaltoolsData['temperature'];
                                $electricaltool->voltage_sensing_ranges = $electricaltoolsData['voltageSensingRanges'] ?? null;
                                $electricaltool->detector = $electricaltoolsData['detector'] ?? null;
                                $electricaltool->operating_altitude = $electricaltoolsData['operatingAltitude'] ?? null;
                                $electricaltool->compatible = $electricaltoolsData['compatible'] ?? null;
                                $electricaltool->bending_angle = is_array($electricaltoolsData['bindingAngle']) ? implode(', ', $electricaltoolsData['bindingAngle']) : $electricaltoolsData['bindingAngle'];
                                $electricaltool->accessories = $electricaltoolsData['accessories'] ?? null;
                                $electricaltool->style = $electricaltoolsData['style'] ?? null;



                                $electricaltool->more_details = is_array($electricaltoolsData['moreDetails']) ? implode(', ', $electricaltoolsData['moreDetails']) : $electricaltoolsData['moreDetails'];



                                $electricaltool->save();



                                $listing = $electricaltool->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $electricaltoolsimg = new Electricaltoolsimg();
                                    $electricaltoolsimg->electricaltool_id = $electricaltool->id;
                                    $electricaltoolsimg->picture = $largePath;
                                    $electricaltoolsimg->picturesmall = $smallPath;
                                    $electricaltoolsimg->picturesxlarge = $xlargePath;
                                    $electricaltoolsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $electricaltoolsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }






                break;






            case 'excursions':




                $excursionsData = $request->input('data.attributes.excursions');




                                $excursion = new Excursion();
                                $excursion->user_id = $user->id;
                                $excursion->onlinestore_id = $onlinestore_id;

                                $excursion->title = $title;
                                $excursion->meta_description = $seo;
                                $excursion->price = $price;
                                $excursion->currency = $currency;
                                $excursion->per = $per;
                                $excursion->phone = $phone;


                                $excursion->address = $address;
                                $excursion->city = $city;
                                $excursion->country = $country;
                                $excursion->zip = $zip;
                                $excursion->description = $description;
                                $excursion->url = $url;
                                $excursion->picture = $thumb;
                                $excursion->startdate  = $startdate ;
                                $excursion->enddate = $enddate;

                                                                                // QA fields
                                $excursion->questiona   = $questiona;
                                $excursion->answera     = $answera;

                                $excursion->questionb   = $questionb;
                                $excursion->answerb     = $answerb;

                                $excursion->questionc   = $questionc;
                                $excursion->answerc     = $answerc;

                                // Policy fields
                                $excursion->policiea    = $policiea;
                                $excursion->policieb    = $policieb;
                                $excursion->policiec    = $policiec;
                                $excursion->policied    = $policied;

                                  // Highlight fields
                                $excursion->detaila = $detaila;
                                $excursion->answerdetaila  = $answerdetaila;

                                $excursion->detailb = $detailb;
                                $excursion->answerdetailb  = $answerdetailb;

                                $excursion->detailc = $detailc;
                                $excursion->answerdetailc  = $answerdetailc;


                                // Storing additional data from excursionsData
                                $excursion->type = $excursionsData['excursionType'] ?? null;
                                $excursion->duration = $excursionsData['duration'] ?? null;
                                $excursion->pickup = $excursionsData['meetingPoint'] ?? null;

                                $excursion->includes = is_array($excursionsData['includes']) ? implode(', ', $excursionsData['includes']) : $excursionsData['includes'];

                                $excursion->not_included = is_array($excursionsData['notIncluded']) ? implode(', ', $excursionsData['notIncluded']) : $excursionsData['notIncluded'];


                                $excursion->max_persons = $excursionsData['groupSize'] ?? null;

                                $excursion->language = is_array($excursionsData['languages']) ? implode(', ', $excursionsData['languages']) : $excursionsData['languages'];



                                $excursion->accessibility = $excursionsData['accessibility'] ?? null;



                                $excursion->more_details = is_array($excursionsData['moreDetails']) ? implode(', ', $excursionsData['moreDetails']) : $excursionsData['moreDetails'];



                                $excursion->save();



                                $listing = $excursion->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $excursionsimg = new Excursionsimg();
                                    $excursionsimg->excursion_id = $excursion->id;
                                    $excursionsimg->picture = $largePath;
                                    $excursionsimg->picturesmall = $smallPath;
                                    $excursionsimg->picturesxlarge = $xlargePath;
                                    $excursionsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $excursionsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;






            case 'mechanical-tools':




                $mechanicaltoolsData = $request->input('data.attributes.mechanicaltools');



                                $mechanicaltool = new Mechanicaltool();
                                $mechanicaltool->user_id = $user->id;
                                $mechanicaltool->onlinestore_id = $onlinestore_id;

                                $mechanicaltool->title = $title;
                                $mechanicaltool->meta_description = $seo;
                                $mechanicaltool->price = $price;
                                $mechanicaltool->currency = $currency;
                                $mechanicaltool->per = $per;
                                $mechanicaltool->phone = $phone;


                                $mechanicaltool->address = $address;
                                $mechanicaltool->city = $city;
                                $mechanicaltool->country = $country;
                                $mechanicaltool->zip = $zip;
                                $mechanicaltool->description = $description;
                                $mechanicaltool->url = $url;
                                $mechanicaltool->picture = $thumb;
                                $mechanicaltool->startdate  = $startdate ;
                                $mechanicaltool->enddate = $enddate;


                                                                                // QA fields
                                $mechanicaltool->questiona   = $questiona;
                                $mechanicaltool->answera     = $answera;

                                $mechanicaltool->questionb   = $questionb;
                                $mechanicaltool->answerb     = $answerb;

                                $mechanicaltool->questionc   = $questionc;
                                $mechanicaltool->answerc     = $answerc;

                                // Policy fields
                                $mechanicaltool->policiea    = $policiea;
                                $mechanicaltool->policieb    = $policieb;
                                $mechanicaltool->policiec    = $policiec;
                                $mechanicaltool->policied    = $policied;



                                // Storing additional data from mechanicaltoolsData
                                $mechanicaltool->tool_type = $mechanicaltoolsData['toolType'] ?? null;
                                $mechanicaltool->condition = $mechanicaltoolsData['condition'] ?? null;
                                $mechanicaltool->power_source = $mechanicaltoolsData['powerSource'] ?? null;
                                $mechanicaltool->voltage = $mechanicaltoolsData['voltage'] ?? null;
                                $mechanicaltool->battery_life = $mechanicaltoolsData['batteryLife'] ?? null;
                                $mechanicaltool->blade_diameter = $mechanicaltoolsData['bladeDiameter'] ?? null;
                                $mechanicaltool->material = $mechanicaltoolsData['material'] ?? null;
                                $mechanicaltool->style = $mechanicaltoolsData['style'] ?? null;
                                $mechanicaltool->cutting_width = $mechanicaltoolsData['cuttingWidth'] ?? null;
                                $mechanicaltool->carburetor_type = $mechanicaltoolsData['carburetorType'] ?? null;



                                $mechanicaltool->more_details = is_array($mechanicaltoolsData['moreDetails']) ? implode(', ', $mechanicaltoolsData['moreDetails']) : $mechanicaltoolsData['moreDetails'];



                                $mechanicaltool->save();



                                $listing = $mechanicaltool->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $mechanicaltoolsimg = new Mechanicaltoolsimg();
                                    $mechanicaltoolsimg->mechanicaltool_id = $mechanicaltool->id;
                                    $mechanicaltoolsimg->picture = $largePath;
                                    $mechanicaltoolsimg->picturesmall = $smallPath;
                                    $mechanicaltoolsimg->picturesxlarge = $xlargePath;
                                    $mechanicaltoolsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $mechanicaltoolsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;





            case 'services':



                $servicesData = $request->input('data.attributes.services');


                                $service = new Service();
                                $service->user_id = $user->id;
                                $service->onlinestore_id = $onlinestore_id;

                                $service->title = $title;
                                $service->meta_description = $seo;
                                $service->price = $price;
                                $service->currency = $currency;
                                $service->per = $per;
                                $service->phone = $phone;

                                $service->address = $address;
                                $service->city = $city;
                                $service->country = $country;
                                $service->zip = $zip;
                                $service->description = $description;
                                $service->url = $url;
                                $service->picture = $thumb;
                                $service->startdate  = $startdate ;
                                $service->enddate = $enddate;

                                                                                // QA fields
                                $service->questiona   = $questiona;
                                $service->answera     = $answera;

                                $service->questionb   = $questionb;
                                $service->answerb     = $answerb;

                                $service->questionc   = $questionc;
                                $service->answerc     = $answerc;

                                // Policy fields
                                $service->policiea    = $policiea;
                                $service->policieb    = $policieb;
                                $service->policiec    = $policiec;
                                $service->policied    = $policied;


                                // Storing additional data from servicesData
                                $service->languages = is_array($servicesData['languages']) ? implode(', ', $servicesData['languages']) : $servicesData['languages'];
                                $service->experience = $servicesData['experience'] ?? null;
                                $service->type_service = $servicesData['type'] ?? null;
                                $service->education = $servicesData['education'] ?? null;
                                $service->delivery_time = $servicesData['deliveryTime'] ?? null;


                                $service->more_details = is_array($servicesData['moreDetails']) ? implode(', ', $servicesData['moreDetails']) : $servicesData['moreDetails'];



                                $service->save();




                                $listing = $service->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $servicesimg = new Servicesimg();
                                    $servicesimg->service_id = $service->id;
                                    $servicesimg->picture = $largePath;
                                    $servicesimg->picturesmall = $smallPath;
                                    $servicesimg->picturesxlarge = $xlargePath;
                                    $servicesimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $servicesimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;





            case 'boats':




                $boatsData = $request->input('data.attributes.boats');

                                $boat = new Boat();
                                $boat->user_id = $user->id;

                                $boat->onlinestore_id = $onlinestore_id;

                                $boat->title = $title;
                                $boat->meta_description = $seo;
                                $boat->price = $price;
                                $boat->currency = $currency;
                                $boat->per = $per;
                                $boat->phone = $phone;

                                $boat->address = $address;
                                $boat->city = $city;
                                $boat->country = $country;
                                $boat->zip = $zip;
                                $boat->description = $description;
                                $boat->url = $url;
                                $boat->picture = $thumb;
                                $boat->startdate  = $startdate ;
                                $boat->enddate = $enddate;

                                                                                // QA fields
                                $boat->questiona   = $questiona;
                                $boat->answera     = $answera;

                                $boat->questionb   = $questionb;
                                $boat->answerb     = $answerb;

                                $boat->questionc   = $questionc;
                                $boat->answerc     = $answerc;

                                // Policy fields
                                $boat->policiea    = $policiea;
                                $boat->policieb    = $policieb;
                                $boat->policiec    = $policiec;
                                $boat->policied    = $policied;


                                // Storing additional data from boatsData
                                $boat->boat_type = $boatsData['boatsType'] ?? null;
                                $boat->capacity = $boatsData['cruiseCapacity'] ?? null;
                                $boat->cabins = $boatsData['numberOfCabins'] ?? null;
                                $boat->berths_in_cabin = $boatsData['berthsInCabin'] ?? null;
                                $boat->cruising_time = $boatsData['dailyCruisingTime'] ?? null;
                                $boat->length = $boatsData['length'] ?? null;
                                $boat->security = is_array($boatsData['security']) ? implode(', ', $boatsData['security']) : $boatsData['security'];
                                $boat->navigation = is_array($boatsData['navigation']) ? implode(', ', $boatsData['navigation']) : $boatsData['navigation'];
                                $boat->kitchen_equipment = is_array($boatsData['kitchenEquipment']) ? implode(', ', $boatsData['kitchenEquipment']) : $boatsData['kitchenEquipment'];


                                $boat->more_details = is_array($boatsData['moreDetails']) ? implode(', ', $boatsData['moreDetails']) : $boatsData['moreDetails'];



                                $boat->save();




                                $listing = $boat->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $boatsimg = new Boatsimg();
                                    $boatsimg->boat_id = $boat->id;
                                    $boatsimg->picture = $largePath;
                                    $boatsimg->picturesmall = $smallPath;
                                    $boatsimg->picturesxlarge = $xlargePath;
                                    $boatsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $boatsimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;






            case 'caravans':



                $caravansData = $request->input('data.attributes.caravans');


                                $caravan = new Caravan();
                                $caravan->user_id = $user->id;
                                $caravan->onlinestore_id = $onlinestore_id;

                                $caravan->title = $title;
                                $caravan->meta_description = $seo;
                                $caravan->price = $price;
                                $caravan->currency = $currency;
                                $caravan->per = $per;
                                $caravan->phone = $phone;

                                $caravan->address = $address;
                                $caravan->city = $city;
                                $caravan->country = $country;
                                $caravan->zip = $zip;
                                $caravan->description = $description;
                                $caravan->url = $url;
                                $caravan->picture = $thumb;
                                $caravan->startdate  = $startdate ;
                                $caravan->enddate = $enddate;


                                                                                // QA fields
                                $caravan->questiona   = $questiona;
                                $caravan->answera     = $answera;

                                $caravan->questionb   = $questionb;
                                $caravan->answerb     = $answerb;

                                $caravan->questionc   = $questionc;
                                $caravan->answerc     = $answerc;

                                // Policy fields
                                $caravan->policiea    = $policiea;
                                $caravan->policieb    = $policieb;
                                $caravan->policiec    = $policiec;
                                $caravan->policied    = $policied;


                                // Storing additional data from caravansData
                                $caravan->gearbox = $caravansData['gearbox'] ?? null;

                                $caravan->model = $caravansData['model'] ?? null;
                                $caravan->bedlinen = $caravansData['sleepingSpaces'] ?? null;
                                $caravan->minimum_age = $caravansData['pets'] ?? null;
                                $caravan->year = $caravansData['insurance'] ?? null;



                                $caravan->fuel_type = $caravansData['fuelType'] ?? null;
                                $caravan->kitchen_equipment = is_array($caravansData['kitchenEquipment']) ? implode(', ', $caravansData['kitchenEquipment']) : $caravansData['kitchenEquipment'];
                                $caravan->toilet = $caravansData['toilet'] ?? null;
                                $caravan->furniture = is_array($caravansData['furniture']) ? implode(', ', $caravansData['furniture']) : $caravansData['furniture'];
                                $caravan->accessories = is_array($caravansData['accessories']) ? implode(', ', $caravansData['accessories']) : $caravansData['accessories'];


                                $caravan->more_details = is_array($caravansData['moreDetails']) ? implode(', ', $caravansData['moreDetails']) : $caravansData['moreDetails'];



                                $caravan->save();




                                $listing = $caravan->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $caravansimg = new Caravansimg();
                                    $caravansimg->caravan_id = $caravan->id;
                                    $caravansimg->picture = $largePath;
                                    $caravansimg->picturesmall = $smallPath;
                                    $caravansimg->picturesxlarge = $xlargePath;
                                    $caravansimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $caravansimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;





            case 'cars':



                $carsData = $request->input('data.attributes.cars');




                                $car = new Car();
                                $car->user_id = $user->id;
                                $car->onlinestore_id = $onlinestore_id;

                                $car->title = $title;
                                $car->meta_description = $seo;
                                $car->price = $price;
                                $car->currency = $currency;
                                $car->per = $per;
                                $car->phone = $phone;

                                $car->address = $address;
                                $car->city = $city;
                                $car->country = $country;
                                $car->zip = $zip;
                                $car->description = $description;
                                $car->url = $url;
                                $car->picture = $thumb;
                                $car->startdate  = $startdate ;
                                $car->enddate = $enddate;


                                                                                // QA fields
                                $car->questiona   = $questiona;
                                $car->answera     = $answera;

                                $car->questionb   = $questionb;
                                $car->answerb     = $answerb;

                                $car->questionc   = $questionc;
                                $car->answerc     = $answerc;

                                // Policy fields
                                $car->policiea    = $policiea;
                                $car->policieb    = $policieb;
                                $car->policiec    = $policiec;
                                $car->policied    = $policied;



                                // Storing additional data from carsData
                                $car->transmission = $carsData['transmission'] ?? null;

                                $car->model = $carsData['model'] ?? null;
                                $car->year = $carsData['insurance'] ?? null;

                                $car->fuel_type = $carsData['fuelType'] ?? null;
                                $car->number_of_doors = $carsData['numberOfDoors'] ?? null;
                                $car->condition = $carsData['condition'] ?? null;
                                $car->more_details = is_array($carsData['moreDetails']) ? implode(', ', $carsData['moreDetails']) : $carsData['moreDetails'];
                                $car->seats = $carsData['seats'] ?? null;




                                $car->save();




                                $listing = $car->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $carsimg = new Carsimg();
                                    $carsimg->car_id = $car->id;
                                    $carsimg->picture = $largePath;
                                    $carsimg->picturesmall = $smallPath;
                                    $carsimg->picturesxlarge = $xlargePath;
                                    $carsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $carsimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;





            case 'motorcycles':




                $motosData = $request->input('data.attributes.motos');




                                $moto = new Moto();
                                $moto->user_id = $user->id;
                                $moto->onlinestore_id = $onlinestore_id;

                                $moto->title = $title;
                                $moto->meta_description = $seo;
                                $moto->price = $price;
                                $moto->currency = $currency;
                                $moto->per = $per;
                                $moto->phone = $phone;

                                $moto->address = $address;
                                $moto->city = $city;
                                $moto->country = $country;
                                $moto->zip = $zip;
                                $moto->description = $description;
                                $moto->url = $url;
                                $moto->picture = $thumb;
                                $moto->startdate  = $startdate ;
                                $moto->enddate = $enddate;


                                                                                // QA fields
                                $moto->questiona   = $questiona;
                                $moto->answera     = $answera;

                                $moto->questionb   = $questionb;
                                $moto->answerb     = $answerb;

                                $moto->questionc   = $questionc;
                                $moto->answerc     = $answerc;

                                // Policy fields
                                $moto->policiea    = $policiea;
                                $moto->policieb    = $policieb;
                                $moto->policiec    = $policiec;
                                $moto->policied    = $policied;



                                // Storing additional data from motosData
                                $moto->condition = $motosData['condition'] ?? null;
                                $moto->children_price = $motosData['motoTypes'] ?? null;
                                $moto->brand_name = $motosData['brand'] ?? null;
                                $moto->gearbox = $motosData['gearbox'] ?? null;
                                $moto->insurance = $motosData['insurance'] ?? null;
                                $moto->power = $motosData['power'] ?? null;
                                $moto->speed = $motosData['speed'] ?? null;
                                $moto->toolkit = $motosData['toolkit'] ?? null;
                                $moto->intercom = $motosData['intercom'] ?? null;


                                $moto->more_details = is_array($motosData['moreDetails']) ? implode(', ', $motosData['moreDetails']) : $motosData['moreDetails'];



                                $moto->save();



                                $listing = $moto->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $motosimg = new Motosimg();
                                    $motosimg->moto_id = $moto->id;
                                    $motosimg->picture = $largePath;
                                    $motosimg->picturesmall = $smallPath;
                                    $motosimg->picturesxlarge = $xlargePath;
                                    $motosimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $motosimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;





            case 'scooters':





                $scootersData = $request->input('data.attributes.scooters');



                                $scooter = new Scooter();
                                $scooter->user_id = $user->id;
                                $scooter->onlinestore_id = $onlinestore_id;

                                $scooter->title = $title;
                                $scooter->meta_description = $seo;
                                $scooter->price = $price;
                                $scooter->currency = $currency;
                                $scooter->per = $per;
                                $scooter->phone = $phone;

                                $scooter->address = $address;
                                $scooter->city = $city;
                                $scooter->country = $country;
                                $scooter->zip = $zip;
                                $scooter->description = $description;
                                $scooter->url = $url;
                                $scooter->picture = $thumb;
                                $scooter->startdate  = $startdate ;
                                $scooter->enddate = $enddate;


                                                                                // QA fields
                                $scooter->questiona   = $questiona;
                                $scooter->answera     = $answera;

                                $scooter->questionb   = $questionb;
                                $scooter->answerb     = $answerb;

                                $scooter->questionc   = $questionc;
                                $scooter->answerc     = $answerc;

                                // Policy fields
                                $scooter->policiea    = $policiea;
                                $scooter->policieb    = $policieb;
                                $scooter->policiec    = $policiec;
                                $scooter->policied    = $policied;




                                // Storing additional data from scootersData
                                $scooter->condition = $scootersData['condition'] ?? null;

                                $scooter->model = $scootersData['model'] ?? null;
                                $scooter->weight_capacity = $scootersData['power'] ?? null;
                                $scooter->maximum_speed = $scootersData['speed'] ?? null;

                                $scooter->more_details = is_array($scootersData['moreDetails']) ? implode(', ', $scootersData['moreDetails']) : $scootersData['moreDetails'];



                                $scooter->save();



                                $listing = $scooter->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $scootersimg = new Scootersimg();
                                    $scootersimg->scooter_id = $scooter->id;
                                    $scootersimg->picture = $largePath;
                                    $scootersimg->picturesmall = $smallPath;
                                    $scootersimg->picturesxlarge = $xlargePath;
                                    $scootersimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $scootersimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;






            case 'airport-taxis':




                $taxiaeroportsData = $request->input('data.attributes.taxiaeroports');



                                $taxiaeroport = new Taxiaeroport();
                                $taxiaeroport->user_id = $user->id;
                                $taxiaeroport->onlinestore_id = $onlinestore_id;

                                $taxiaeroport->title = $title;
                                $taxiaeroport->meta_description = $seo;
                                $taxiaeroport->price = $price;
                                $taxiaeroport->currency = $currency;
                                $taxiaeroport->per = $per;
                                $taxiaeroport->phone = $phone;

                                $taxiaeroport->address = $address;
                                $taxiaeroport->city = $city;
                                $taxiaeroport->country = $country;
                                $taxiaeroport->zip = $zip;
                                $taxiaeroport->description = $description;
                                $taxiaeroport->url = $url;
                                $taxiaeroport->picture = $thumb;
                                $taxiaeroport->startdate  = $startdate ;
                                $taxiaeroport->enddate = $enddate;


                                                                                // QA fields
                                $taxiaeroport->questiona   = $questiona;
                                $taxiaeroport->answera     = $answera;

                                $taxiaeroport->questionb   = $questionb;
                                $taxiaeroport->answerb     = $answerb;

                                $taxiaeroport->questionc   = $questionc;
                                $taxiaeroport->answerc     = $answerc;

                                // Policy fields
                                $taxiaeroport->policiea    = $policiea;
                                $taxiaeroport->policieb    = $policieb;
                                $taxiaeroport->policiec    = $policiec;
                                $taxiaeroport->policied    = $policied;



                                // Storing additional data from taxiaeroportsData

                                $taxiaeroport->model = $taxiaeroportsData['model'] ?? null;
                                $taxiaeroport->brand_name = $taxiaeroportsData['driverName'] ?? null;
                                $taxiaeroport->year = $taxiaeroportsData['vehicleNumber'] ?? null;
                                $taxiaeroport->detailc = $taxiaeroportsData['driverContact'] ?? null;
                                $taxiaeroport->answerdetailc = $taxiaeroportsData['taxiType'] ?? null;


                                $taxiaeroport->passengers = $taxiaeroportsData['passengers'] ?? null;
                                $taxiaeroport->luggage = $taxiaeroportsData['luggage'] ?? null;
                                $taxiaeroport->storage = $taxiaeroportsData['storage'] ?? null;


                                $taxiaeroport->more_details = is_array($taxiaeroportsData['moreDetails']) ? implode(', ', $taxiaeroportsData['moreDetails']) : $taxiaeroportsData['moreDetails'];



                                $taxiaeroport->save();




                                $listing = $taxiaeroport->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $taxiaeroportsimg = new Taxiaeroportsimg();
                                    $taxiaeroportsimg->taxiaeroport_id = $taxiaeroport->id;
                                    $taxiaeroportsimg->picture = $largePath;
                                    $taxiaeroportsimg->picturesmall = $smallPath;
                                    $taxiaeroportsimg->picturesxlarge = $xlargePath;
                                    $taxiaeroportsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $taxiaeroportsimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;





            case 'transportation':




                $transportationsData = $request->input('data.attributes.transportations');



                                $transportation = new Transportation();
                                $transportation->user_id = $user->id;
                                $transportation->onlinestore_id = $onlinestore_id;

                                $transportation->title = $title;
                                $transportation->meta_description = $seo;
                                $transportation->price = $price;
                                $transportation->currency = $currency;
                                $transportation->phone = $phone;
                                $transportation->per = $per;
                                $transportation->address = $address;
                                $transportation->city = $city;
                                $transportation->country = $country;
                                $transportation->zip = $zip;
                                $transportation->description = $description;
                                $transportation->url = $url;
                                $transportation->picture = $thumb;
                                $transportation->startdate  = $startdate ;
                                $transportation->enddate = $enddate;


                                                                                // QA fields
                                $transportation->questiona   = $questiona;
                                $transportation->answera     = $answera;

                                $transportation->questionb   = $questionb;
                                $transportation->answerb     = $answerb;

                                $transportation->questionc   = $questionc;
                                $transportation->answerc     = $answerc;

                                // Policy fields
                                $transportation->policiea    = $policiea;
                                $transportation->policieb    = $policieb;
                                $transportation->policiec    = $policiec;
                                $transportation->policied    = $policied;




                                $transportation->model = $transportationsData['model'] ?? null;
                                $transportation->food_allowed = $transportationsData['driverName'] ?? null;
                                $transportation->year = $transportationsData['vehicleNumber'] ?? null;
                                $transportation->type = $transportationsData['type'] ?? null;


                                $transportation->passengers = $transportationsData['passengers'] ?? null;
                                $transportation->luggage = $transportationsData['luggage'] ?? null;
                                $transportation->condition = $transportationsData['condition'] ?? null;
                                $transportation->duration = is_array($transportationsData['duration']) ? implode(', ', $transportationsData['duration']) : $transportationsData['duration'];
                                $transportation->gearbox = $transportationsData['gearbox'] ?? null;


                                $transportation->more_details = is_array($transportationsData['moreDetails']) ? implode(', ', $transportationsData['moreDetails']) : $transportationsData['moreDetails'];




                                $transportation->save();




                                $listing = $transportation->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $transportationsimg = new Transportationsimg();
                                    $transportationsimg->transportation_id = $transportation->id;
                                    $transportationsimg->picture = $largePath;
                                    $transportationsimg->picturesmall = $smallPath;
                                    $transportationsimg->picturesxlarge = $xlargePath;
                                    $transportationsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $transportationsimg->save();



                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }



                break;







            case 'bicycles':




                $velosData = $request->input('data.attributes.velos');

                                $velo = new Velo();
                                $velo->user_id = $user->id;
                                $velo->onlinestore_id = $onlinestore_id;

                                $velo->title = $title;
                                $velo->meta_description = $seo;
                                $velo->price = $price;
                                $velo->currency = $currency;
                                $velo->per = $per;
                                $velo->phone = $phone;

                                $velo->address = $address;
                                $velo->city = $city;
                                $velo->country = $country;
                                $velo->zip = $zip;
                                $velo->description = $description;
                                $velo->url = $url;
                                $velo->picture = $thumb;
                                $velo->startdate  = $startdate ;
                                $velo->enddate = $enddate;


                                                                                // QA fields
                                $velo->questiona   = $questiona;
                                $velo->answera     = $answera;

                                $velo->questionb   = $questionb;
                                $velo->answerb     = $answerb;

                                $velo->questionc   = $questionc;
                                $velo->answerc     = $answerc;

                                // Policy fields
                                $velo->policiea    = $policiea;
                                $velo->policieb    = $policieb;
                                $velo->policiec    = $policiec;
                                $velo->policied    = $policied;



                                $velo->bike_type = $velosData['bikeType'] ?? null;
                                $velo->seatpost = $velosData['seatpost'] ?? null;
                                $velo->condition = $velosData['condition'] ?? null;
                                $velo->storage = is_array($velosData['storage']) ? implode(', ', $velosData['storage']) : $velosData['storage'];
                                $velo->fork = $velosData['fork'] ?? null;
                                $velo->gear = $velosData['gear'] ?? null;
                                $velo->more_details = is_array($velosData['moreDetails']) ? implode(', ', $velosData['moreDetails']) : $velosData['moreDetails'];



                                $velo->save();



                                $listing = $velo->listing()->create([
                                    'category'       => $category,
                                    'title'          => $title,
                                    'price'          => $price,
                                    'currency'       => $currency,
                                    'per'            => $per,
                                    'phone'          => $phone,
                                    'city'           => $city,
                                    'zip'            => $zip,
                                    'description'    => $description,
                                    'picture'        => $thumb,
                                    'url'            => $url,
                                    'user_id'        => $user->id,
                                    'onlinestore_id' => $onlinestore_id,
                                ]);




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $velosimg = new Velosimg();
                                    $velosimg->velo_id = $velo->id;
                                    $velosimg->picture = $largePath;
                                    $velosimg->picturesmall = $smallPath;
                                    $velosimg->picturesxlarge = $xlargePath;
                                    $velosimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $velosimg->save();


                                    $listingsimg = new Listingsimg();
                                    $listingsimg->listing_id = $listing->id;
                                    $listingsimg->picture = $largePath;
                                    $listingsimg->picturesmall = $smallPath;
                                    $listingsimg->picturesxlarge = $xlargePath;
                                    $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $listingsimg->save();
                                }




                break;






            default:
                // Default code
                break;
        }




        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'category' => $listing->category,
                    'user_id' => $listing->user_id,
                    'created_at' => $listing->created_at,
                    'updated_at' => $listing->updated_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ]
        ], 201); // 201 Created status code
    }





    public function update(JsonApiRoute $route, Store $store )
    {
        $user = Auth::user();

        $userstore = Onlinestore::where('user_id', $user->id)->first();

        $onlinestore_id = $userstore ? $userstore->id : 0;



        $request = app('request'); // Retrieve the current request



        // Get the ID from the route parameters
        $id = $route->resourceId();


                // Validate the request
        $request->validate([
            'attributes.category' => 'required|string',
            'attributes.title' => 'required|string',
            'attributes.description' => 'required|string',

        ]);



        $category = $request->input('attributes.category');
        $description = $request->input('attributes.description');
        $title = $request->input('attributes.title');
        $seo = $request->input('attributes.seo');
        $address = $request->input('attributes.address');

        $city = strtolower($request->input('attributes.city'));
        $country = $request->input('attributes.country');
        $zip = $request->input('attributes.zip');

        $startdate = $request->input('attributes.startdate');
        $enddate = $request->input('attributes.enddate');
        $price = $request->input('attributes.price');

        $phone = preg_replace('/\D/', '', $request->input('attributes.phone'));
        $currency = $request->input('attributes.currency');

        $per = $request->input('attributes.per');



      // QA fields
        $questiona   = $request->input('attributes.questiona');
        $answera     = $request->input('attributes.answera');

        $questionb   = $request->input('attributes.questionb');
        $answerb     = $request->input('attributes.answerb');

        $questionc   = $request->input('attributes.questionc');
        $answerc     = $request->input('data.attributes.answerc');

        // Policy fields
        $policiea    = $request->input('attributes.policiea');
        $policieb    = $request->input('attributes.policieb');
        $policiec    = $request->input('attributes.policiec');
        $policied    = $request->input('attributes.policied');



        // Highlight fields
        $detaila = $request->input('attributes.detaila');
        $answerdetaila  = $request->input('attributes.answerdetaila');

        $detailb = $request->input('attributes.detailb');
        $answerdetailb  = $request->input('attributes.answerdetailb');

        $detailc = $request->input('attributes.detailc');
        $answerdetailc  = $request->input('attributes.answerdetailc');



        // Itinerary fields
        $day1title = $request->input('attributes.day1title');
        $day1desc  = $request->input('attributes.day1desc');

        $day2title = $request->input('attributes.day2title');
        $day2desc  = $request->input('attributes.day2desc');

        $day3title = $request->input('attributes.day3title');
        $day3desc  = $request->input('attributes.day3desc');

        $day4title = $request->input('attributes.day4title');
        $day4desc  = $request->input('attributes.day4desc');

        $day5title = $request->input('attributes.day5title');
        $day5desc  = $request->input('attributes.day5desc');

        $day6title = $request->input('attributes.day6title');
        $day6desc  = $request->input('attributes.day6desc');

        $day7title = $request->input('attributes.day7title');
        $day7desc  = $request->input('attributes.day7desc');





        $imagePathslarge = $request->input('attributes.imagePathslarge') ;
        $imagePathssmall = $request->input('attributes.imagePathssmall') ;
        $imagePathsxlarge = $request->input('attributes.imagePathsxlarge') ;
        $thumb = $request->input('attributes.thumb') ;


        $oldimagePathslarge = $request->input('attributes.oldimagePathslarge');




            // Find the existing listing
        $listing = Listing::findOrFail($id);


        // 🚀 2. INTRODUCE MORPH RELATION: Instantly grab the specific category model record
        $listable = $listing->listable;

        if (!$listable) {
            return response()->json(['error' => 'Associated category item not found.'], 404);
        }




        $existingImages = Listingsimg::where('listing_id', $listing->id)->get();






            foreach ($existingImages as $image) {
                // Check if the image is in the oldimagePathslarge array
                if (!in_array($image->picture, $oldimagePathslarge)) {





                    // Delete from DigitalOcean Spaces (Large)
                    if (Storage::disk('spaces')->exists('storage/listinglarge/' . $image->picture)) {
                        Storage::disk('spaces')->delete('storage/listinglarge/' . $image->picture);
                    }

                    // Delete from DigitalOcean Spaces (Small)
                    if (Storage::disk('spaces')->exists('storage/listingsmall/' . $image->picturesmall)) {
                        Storage::disk('spaces')->delete('storage/listingsmall/' . $image->picturesmall);
                    }

                    // Delete from DigitalOcean Spaces (X-Large)
                    if (Storage::disk('spaces')->exists('storage/listingxlarge/' . $image->picturesxlarge)) {
                        Storage::disk('spaces')->delete('storage/listingxlarge/' . $image->picturesxlarge);
                    }

                    // Optionally, delete the image record from the database
                    $image->delete();
                }
            }




        // Fetch the remaining images in the database that match the oldimagePathslarge
        $remainingImages = Listingsimg::where('listing_id', $listing->id)
            ->whereIn('picture', $oldimagePathslarge) // Only keep images that are in oldimagePathslarge
            ->get();


            Listingsimg::where('listing_id', $listing->id)->delete();


            $imagePathslarge = $imagePathslarge ?? [];
            $imagePathssmall = $imagePathssmall ?? [];
            $imagePathsxlarge = $imagePathsxlarge ?? [];

            foreach ($remainingImages as $image) {
                // Update the actual arrays by appending values
                $imagePathslarge = array_merge($imagePathslarge, [$image->picture]);
                $imagePathssmall = array_merge($imagePathssmall, [$image->picturesmall]);
                $imagePathsxlarge = array_merge($imagePathsxlarge, [$image->picturesxlarge]);
            }

            $url = $listing->url;



            $listing->category = $category;
            $listing->title = $title;

            $listing->price = $price;
            $listing->currency = $currency;
            $listing->per = $per;
            $listing->phone = $phone;

            $listing->city = $city;
            $listing->zip = $zip;

            $listing->description = $description;



            $listing->picture = $imagePathssmall[0];


            $listing->user_id = $user->id;
            $listing->onlinestore_id = $onlinestore_id;

            $listing->save();

            $thumb = $imagePathssmall[0];


        foreach ($imagePathslarge as $index => $largePath) {

            $smallPath = $imagePathssmall[$index];
                        $xlargePath = $imagePathsxlarge[$index];


            $listingsimg = new Listingsimg();
            $listingsimg->listing_id = $listing->id;
            $listingsimg->picture = $largePath;
            $listingsimg->picturesmall = $smallPath;
            $listingsimg->picturesxlarge = $xlargePath;
            $listingsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

            $listingsimg->save();
        }




        switch ($category) {










            case 'surf':


                $surfsData = $request->input('attributes.surfs');



                $surf = Surf::where('url', $url)->first();

                                $surf->user_id = $user->id;
                                $surf->onlinestore_id = $onlinestore_id;

                                $surf->title = $title;
                                $surf->meta_description = $seo;
                                $surf->price = $price;
                                $surf->currency = $currency;
                                $surf->per = $per;
                                $surf->phone = $phone;

                                $surf->address = $address;
                                $surf->city = $city;
                                $surf->country = $country;
                                $surf->zip = $zip;
                                $surf->description = $description;

                                $surf->picture = $thumb;
                                $surf->startdate  = $startdate ;
                                $surf->enddate = $enddate;


                                                                                // QA fields
                                $surf->questiona   = $questiona;
                                $surf->answera     = $answera;

                                $surf->questionb   = $questionb;
                                $surf->answerb     = $answerb;

                                $surf->questionc   = $questionc;
                                $surf->answerc     = $answerc;

                                // Policy fields
                                $surf->policiea    = $policiea;
                                $surf->policieb    = $policieb;
                                $surf->policiec    = $policiec;
                                $surf->policied    = $policied;



                                // Storing additional data from surfsData
                                $surf->surf_category = $surfsData['surfCategory'] ?? null;
                                $surf->board_types = $surfsData['surfTypes'] ?? null;
                                $surf->board_size = $surfsData['surfingSize'] ?? null;
                                $surf->wetsuits = is_array($surfsData['surfWetsuits']) ? implode(', ', $surfsData['surfWetsuits']) : $surfsData['surfWetsuits'];
                                $surf->surf_other = is_array($surfsData['surfOther']) ? implode(', ', $surfsData['surfOther']) : $surfsData['surfOther'];


                                $surf->more_details = is_array($surfsData['moreDetails']) ? implode(', ', $surfsData['moreDetails']) : $surfsData['moreDetails'];



                                $surf->save();

                                Surfsimg::where('surf_id', $surf->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $surfsimg = new Surfsimg();
                                    $surfsimg->surf_id = $surf->id;
                                    $surfsimg->picture = $largePath;
                                    $surfsimg->picturesmall = $smallPath;
                                    $surfsimg->picturesxlarge = $xlargePath;
                                    $surfsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $surfsimg->save();
                                }




                break;







            case 'cameras':


                $camerasData = $request->input('attributes.cameras');




                $camera = Camera::where('url', $url)->first();

                                $camera->user_id = $user->id;
                                $camera->onlinestore_id = $onlinestore_id;

                                $camera->title = $title;
                                $camera->meta_description = $seo;
                                $camera->price = $price;
                                $camera->currency = $currency;
                                $camera->per = $per;
                                $camera->phone = $phone;

                                $camera->address = $address;
                                $camera->city = $city;
                                $camera->country = $country;
                                $camera->zip = $zip;
                                $camera->description = $description;

                                $camera->picture = $thumb;
                                $camera->startdate  = $startdate ;
                                $camera->enddate = $enddate;


                                                                                // QA fields
                                $camera->questiona   = $questiona;
                                $camera->answera     = $answera;

                                $camera->questionb   = $questionb;
                                $camera->answerb     = $answerb;

                                $camera->questionc   = $questionc;
                                $camera->answerc     = $answerc;

                                // Policy fields
                                $camera->policiea    = $policiea;
                                $camera->policieb    = $policieb;
                                $camera->policiec    = $policiec;
                                $camera->policied    = $policied;


                                // Storing additional data from camerasData
                                $camera->photo_size = $camerasData['photoSize'] ?? null;
                                $camera->sensor_size = $camerasData['sensorSize'] ?? null;
                                $camera->image_stabilization = $camerasData['imageStabilization'] ?? null;
                                $camera->shutter_speed = $camerasData['shutterSpeed'] ?? null;
                                $camera->exposure_control = $camerasData['exposureControl'] ?? null;
                                $camera->image_resolution = $camerasData['imageResolution'] ?? null;
                                $camera->condition = $camerasData['condition'] ?? null;
                                $camera->connectivity = is_array($camerasData['connectivity']) ? implode(', ', $camerasData['connectivity']) : $camerasData['connectivity'];
                                $camera->memory = $camerasData['memory'] ?? null;
                                $camera->lens = $camerasData['lens'] ?? null;


                                $camera->more_details = is_array($camerasData['moreDetails']) ? implode(', ', $camerasData['moreDetails']) : $camerasData['moreDetails'];



                                $camera->save();

                                Camerasimg::where('camera_id', $camera->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $camerasimg = new Camerasimg();
                                    $camerasimg->camera_id = $camera->id;
                                    $camerasimg->picture = $largePath;
                                    $camerasimg->picturesmall = $smallPath;
                                    $camerasimg->picturesxlarge = $xlargePath;
                                    $camerasimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $camerasimg->save();
                                }




                break;







            case 'tours':


                $toursData = $request->input('attributes.tours');

                $tour = Tour::where('url', $url)->first();

                                $tour->user_id = $user->id;
                                $tour->onlinestore_id = $onlinestore_id;

                                $tour->title = $title;
                                $tour->meta_description = $seo;
                                $tour->price = $price;
                                $tour->currency = $currency;
                                $tour->per = $per;
                                $tour->phone = $phone;

                                $tour->address = $address;
                                $tour->city = $city;
                                $tour->country = $country;
                                $tour->zip = $zip;
                                $tour->description = $description;

                                $tour->picture = $thumb;
                                $tour->startdate  = $startdate ;
                                $tour->enddate = $enddate;


                                                                                // QA fields
                                $tour->questiona   = $questiona;
                                $tour->answera     = $answera;

                                $tour->questionb   = $questionb;
                                $tour->answerb     = $answerb;

                                $tour->questionc   = $questionc;
                                $tour->answerc     = $answerc;

                                // Policy fields
                                $tour->policiea    = $policiea;
                                $tour->policieb    = $policieb;
                                $tour->policiec    = $policiec;
                                $tour->policied    = $policied;


                                // Itinerary fields
                                $tour->detaila = $day1title;
                                $tour->answerdetaila  = $day1desc;

                                $tour->detailb = $day2title;
                                $tour->answerdetailb  = $day2desc;

                                $tour->detailc = $day3title;
                                $tour->answerdetailc  = $day3desc;

                                $tour->detaild = $day4title;
                                $tour->answerdetaild  = $day4desc;

                                $tour->detaile = $day5title;
                                $tour->answerdetaile  = $day5desc;

                                $tour->detailf = $day6title;
                                $tour->answerdetailf  = $day6desc;

                                $tour->detailg = $day7title;
                                $tour->answerdetailg  = $day7desc;



                                // Storing additional data from toursData




                                $tour->duration = $toursData['duration'] ?? null;
                                $tour->pickup = $toursData['departure'] ?? null;
                                $tour->type = $toursData['type'] ?? null;
                                $tour->not_included = $toursData['includes'] ?? null;
                                $tour->cancellation = $toursData['cancellation'] ?? null;

                                $tour->language = is_array($toursData['language']) ? implode(', ', $toursData['language']) : $toursData['language'];
                                $tour->bring = is_array($toursData['bring']) ? implode(', ', $toursData['bring']) : $toursData['bring'];




                                $tour->more_details = is_array($toursData['moreDetails']) ? implode(', ', $toursData['moreDetails']) : $toursData['moreDetails'];


                                $tour->save();

                                Toursimg::where('tour_id', $tour->id)->delete();






                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $toursimg = new Toursimg();
                                    $toursimg->tour_id = $tour->id;
                                    $toursimg->picture = $largePath;
                                    $toursimg->picturesmall = $smallPath;
                                    $toursimg->picturesxlarge = $xlargePath;
                                    $toursimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $toursimg->save();
                                }



                break;







            case 'apartments':


                $apartmentsData = $request->input('attributes.apartments');



                $apartment = Apartment::where('url', $url)->first();

                                $apartment->user_id = $user->id;
                                $apartment->onlinestore_id = $onlinestore_id;

                                $apartment->title = $title;
                                $apartment->meta_description = $seo;
                                $apartment->price = $price;
                                $apartment->currency = $currency;
                                $apartment->per = $per;
                                $apartment->phone = $phone;

                                $apartment->address = $address;
                                $apartment->city = $city;
                                $apartment->country = $country;
                                $apartment->zip = $zip;
                                $apartment->description = $description;

                                $apartment->picture = $thumb;
                                $apartment->startdate  = $startdate ;
                                $apartment->enddate = $enddate;


                                                                                // QA fields
                                $apartment->questiona   = $questiona;
                                $apartment->answera     = $answera;

                                $apartment->questionb   = $questionb;
                                $apartment->answerb     = $answerb;

                                $apartment->questionc   = $questionc;
                                $apartment->answerc     = $answerc;

                                // Policy fields
                                $apartment->policiea    = $policiea;
                                $apartment->policieb    = $policieb;
                                $apartment->policiec    = $policiec;
                                $apartment->policied    = $policied;





                                $apartment->rooms = $apartmentsData['rooms'] ?? null;
                                $apartment->surface = $apartmentsData['surface'] ?? null;

                                $apartment->living_rooms = $apartmentsData['livingRooms'] ?? null;
                                $apartment->bathrooms = $apartmentsData['bathrooms'] ?? null;
                                $apartment->bedrooms = $apartmentsData['bedrooms'] ?? null;
                                $apartment->security_system = is_array($apartmentsData['securitySystem']) ? implode(', ', $apartmentsData['securitySystem']) : $apartmentsData['securitySystem'];
                                $apartment->equipped_kitchen = is_array($apartmentsData['kitchen']) ? implode(', ', $apartmentsData['kitchen']) : $apartmentsData['kitchen'];
                                $apartment->service = is_array($apartmentsData['service']) ? implode(', ', $apartmentsData['service']) : $apartmentsData['service'];
                                $apartment->facilities = is_array($apartmentsData['facilities']) ? implode(', ', $apartmentsData['facilities']) : $apartmentsData['facilities'];


                                $apartment->more_details = is_array($apartmentsData['moreDetails']) ? implode(', ', $apartmentsData['moreDetails']) : $apartmentsData['moreDetails'];



                                $apartment->save();

                                Apartmentsimg::where('apartment_id', $apartment->id)->delete();



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $apartmentsimg = new Apartmentsimg();
                                    $apartmentsimg->apartment_id = $apartment->id;
                                    $apartmentsimg->picture = $largePath;
                                    $apartmentsimg->picturesmall = $smallPath;
                                    $apartmentsimg->picturesxlarge = $xlargePath;
                                    $apartmentsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $apartmentsimg->save();
                                }



                break;










            case 'riads':




                $riadsData = $request->input('attributes.riads');


                $riad = Riad::where('url', $url)->first();

                                $riad->user_id = $user->id;
                                $riad->onlinestore_id = $onlinestore_id;

                                $riad->title = $title;
                                $riad->meta_description = $seo;
                                $riad->price = $price;
                                $riad->currency = $currency;
                                $riad->per = $per;
                                $riad->phone = $phone;

                                $riad->address = $address;
                                $riad->city = $city;
                                $riad->country = $country;
                                $riad->zip = $zip;
                                $riad->description = $description;

                                $riad->picture = $thumb;
                                $riad->startdate  = $startdate ;
                                $riad->enddate = $enddate;


                                                                                // QA fields
                                $riad->questiona   = $questiona;
                                $riad->answera     = $answera;

                                $riad->questionb   = $questionb;
                                $riad->answerb     = $answerb;

                                $riad->questionc   = $questionc;
                                $riad->answerc     = $answerc;

                                // Policy fields
                                $riad->policiea    = $policiea;
                                $riad->policieb    = $policieb;
                                $riad->policiec    = $policiec;
                                $riad->policied    = $policied;



                                // Storing additional data from riadsData
                                $riad->entire_home = $riadsData['entire_home'] ?? null;
                                $riad->doorkeeper = $riadsData['doorkeeper'] ?? null;
                                $riad->security_system = is_array($riadsData['securitySystem']) ? implode(', ', $riadsData['securitySystem']) : $riadsData['securitySystem'];
                                $riad->equipped_kitchen = $riadsData['equipped_kitchen'] ?? null;






                                $riad->pool = $riadsData['pool'] ?? null;
                                $riad->rooms = $riadsData['rooms'] ?? null;
                                $riad->living_rooms = $riadsData['livingRooms'] ?? null;
                                $riad->surface = $riadsData['surface'] ?? null;

                                $riad->bedrooms = $riadsData['bedrooms'] ?? null;
                                $riad->bathrooms = $riadsData['bathrooms'] ?? null;
                                $riad->garden = $riadsData['garden'] ?? null;
















                                $riad->more_details = is_array($riadsData['moreDetails']) ? implode(', ', $riadsData['moreDetails']) : $riadsData['moreDetails'];



                                $riad->save();

                                Riadsimg::where('riad_id', $riad->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $riadsimg = new Riadsimg();
                                    $riadsimg->riad_id = $riad->id;
                                    $riadsimg->picture = $largePath;
                                    $riadsimg->picturesmall = $smallPath;
                                    $riadsimg->picturesxlarge = $xlargePath;
                                    $riadsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $riadsimg->save();
                                }



                break;






            case 'villas':




                $villasData = $request->input('attributes.villas');

                $villa = Villa::where('url', $url)->first();

                                $villa->user_id = $user->id;
                                $villa->onlinestore_id = $onlinestore_id;

                                $villa->title = $title;
                                $villa->meta_description = $seo;
                                $villa->price = $price;
                                $villa->currency = $currency;
                                $villa->per = $per;
                                $villa->phone = $phone;

                                $villa->address = $address;
                                $villa->city = $city;
                                $villa->country = $country;
                                $villa->zip = $zip;
                                $villa->description = $description;

                                $villa->picture = $thumb;
                                $villa->startdate  = $startdate ;
                                $villa->enddate = $enddate;


                                                                                // QA fields
                                $villa->questiona   = $questiona;
                                $villa->answera     = $answera;

                                $villa->questionb   = $questionb;
                                $villa->answerb     = $answerb;

                                $villa->questionc   = $questionc;
                                $villa->answerc     = $answerc;

                                // Policy fields
                                $villa->policiea    = $policiea;
                                $villa->policieb    = $policieb;
                                $villa->policiec    = $policiec;
                                $villa->policied    = $policied;



                                $villa->rooms = $villasData['rooms'] ?? null;
                                $villa->surface = $villasData['surface'] ?? null;

                                $villa->living_rooms = $villasData['livingRooms'] ?? null;
                                $villa->bedrooms = $villasData['bedrooms'] ?? null;
                                $villa->bathrooms = $villasData['bathrooms'] ?? null;
                                $villa->view = $villasData['view'] ?? null;
                                $villa->security_system = is_array($villasData['securitySystem']) ? implode(', ', $villasData['securitySystem']) : $villasData['securitySystem'];
                                $villa->facilities = is_array($villasData['facilities']) ? implode(', ', $villasData['facilities']) : $villasData['facilities'];
                                $villa->amenities = is_array($villasData['amenities']) ? implode(', ', $villasData['amenities']) : $villasData['amenities'];
                                $villa->services = is_array($villasData['services']) ? implode(', ', $villasData['services']) : $villasData['services'];

                                $villa->more_details = is_array($villasData['moreDetails']) ? implode(', ', $villasData['moreDetails']) : $villasData['moreDetails'];



                                $villa->save();


                                Villasimg::where('villa_id', $villa->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $villasimg = new Villasimg();
                                    $villasimg->villa_id = $villa->id;
                                    $villasimg->picture = $largePath;
                                    $villasimg->picturesmall = $smallPath;
                                    $villasimg->picturesxlarge = $xlargePath;
                                    $villasimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $villasimg->save();
                                }


                break;






            case 'activities':



                $activitiesData = $request->input('attributes.activities');


                $activity = Activity::where('url', $url)->first();

                                $activity->user_id = $user->id;
                                $activity->onlinestore_id = $onlinestore_id;

                                $activity->title = $title;
                                $activity->meta_description = $seo;
                                $activity->price = $price;
                                $activity->currency = $currency;
                                $activity->phone = $phone;
                                $activity->per = $per;
                                $activity->address = $address;
                                $activity->city = $city;
                                $activity->country = $country;
                                $activity->zip = $zip;
                                $activity->description = $description;

                                $activity->picture = $thumb;
                                $activity->startdate  = $startdate ;
                                $activity->enddate = $enddate;


                                                                                // QA fields
                                $activity->questiona   = $questiona;
                                $activity->answera     = $answera;

                                $activity->questionb   = $questionb;
                                $activity->answerb     = $answerb;

                                $activity->questionc   = $questionc;
                                $activity->answerc     = $answerc;

                                // Policy fields
                                $activity->policiea    = $policiea;
                                $activity->policieb    = $policieb;
                                $activity->policiec    = $policiec;
                                $activity->policied    = $policied;

                                // Highlight fields
                                $activity->detaila = $detaila;
                                $activity->answerdetaila  = $answerdetaila;

                                $activity->detailb = $detailb;
                                $activity->answerdetailb  = $answerdetailb;

                                $activity->detailc = $detailc;
                                $activity->answerdetailc  = $answerdetailc;




                                $activity->type = $activitiesData['type'] ?? null;
                                $activity->equipment = is_array($activitiesData['equipment']) ? implode(', ', $activitiesData['equipment']) : $activitiesData['equipment'];
                                $activity->age_requirement = $activitiesData['ageRequirement'] ?? null;
                                $activity->duration = $activitiesData['duration'] ?? null;
                                $activity->language = is_array($activitiesData['language']) ? implode(', ', $activitiesData['language']) : $activitiesData['language'];

                                $activity->cancellation = $activitiesData['cancellation'] ?? null;
                                $activity->safety_equipment = is_array($activitiesData['safetyEquipment']) ? implode(', ', $activitiesData['safetyEquipment']) : $activitiesData['safetyEquipment'];
                                $activity->monitor = $activitiesData['monitor'] ?? null;

                                $activity->more_details = is_array($activitiesData['moreDetails']) ? implode(', ', $activitiesData['moreDetails']) : $activitiesData['moreDetails'];



                                $activity->save();

                                Activitiesimg::where('activity_id', $activity->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $activitiesimg = new Activitiesimg();
                                    $activitiesimg->activity_id = $activity->id;
                                    $activitiesimg->picture = $largePath;
                                    $activitiesimg->picturesmall = $smallPath;
                                    $activitiesimg->picturesxlarge = $xlargePath;
                                    $activitiesimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $activitiesimg->save();
                                }


                break;







            case 'electrical-tools':




                $electricaltoolsData = $request->input('attributes.electricaltools');



                $electricaltool = Electricaltool::where('url', $url)->first();

                                $electricaltool->user_id = $user->id;
                                $electricaltool->onlinestore_id = $onlinestore_id;

                                $electricaltool->title = $title;
                                $electricaltool->meta_description = $seo;
                                $electricaltool->price = $price;
                                $electricaltool->currency = $currency;
                                $electricaltool->per = $per;
                                $electricaltool->phone = $phone;

                                $electricaltool->address = $address;
                                $electricaltool->city = $city;
                                $electricaltool->country = $country;
                                $electricaltool->zip = $zip;
                                $electricaltool->description = $description;

                                $electricaltool->picture = $thumb;
                                $electricaltool->startdate  = $startdate ;
                                $electricaltool->enddate = $enddate;


                                                                                // QA fields
                                $electricaltool->questiona   = $questiona;
                                $electricaltool->answera     = $answera;

                                $electricaltool->questionb   = $questionb;
                                $electricaltool->answerb     = $answerb;

                                $electricaltool->questionc   = $questionc;
                                $electricaltool->answerc     = $answerc;

                                // Policy fields
                                $electricaltool->policiea    = $policiea;
                                $electricaltool->policieb    = $policieb;
                                $electricaltool->policiec    = $policiec;
                                $electricaltool->policied    = $policied;



                                // Storing additional data from electricaltoolsData
                                $electricaltool->tool_type = $electricaltoolsData['toolType'] ?? null;
                                $electricaltool->condition = $electricaltoolsData['condition'] ?? null;
                                $electricaltool->voltage = $electricaltoolsData['voltage'] ?? null;
                                $electricaltool->amperage = is_array($electricaltoolsData['amperage']) ? implode(', ', $electricaltoolsData['amperage']) : $electricaltoolsData['amperage'];
                                $electricaltool->cord_length = is_array($electricaltoolsData['cordLength']) ? implode(', ', $electricaltoolsData['cordLength']) : $electricaltoolsData['cordLength'];
                                $electricaltool->battery_life = is_array($electricaltoolsData['batteryLife']) ? implode(', ', $electricaltoolsData['batteryLife']) : $electricaltoolsData['batteryLife'];
                                $electricaltool->display = $electricaltoolsData['display'] ?? null;
                                $electricaltool->frequency = $electricaltoolsData['frequency'] ?? null;
                                $electricaltool->temperature = is_array($electricaltoolsData['temperature']) ? implode(', ', $electricaltoolsData['temperature']) : $electricaltoolsData['temperature'];
                                $electricaltool->voltage_sensing_ranges = $electricaltoolsData['voltageSensingRanges'] ?? null;
                                $electricaltool->detector = $electricaltoolsData['detector'] ?? null;
                                $electricaltool->operating_altitude = $electricaltoolsData['operatingAltitude'] ?? null;
                                $electricaltool->compatible = $electricaltoolsData['compatible'] ?? null;
                                $electricaltool->bending_angle = is_array($electricaltoolsData['bindingAngle']) ? implode(', ', $electricaltoolsData['bindingAngle']) : $electricaltoolsData['bindingAngle'];
                                $electricaltool->accessories = $electricaltoolsData['accessories'] ?? null;
                                $electricaltool->style = $electricaltoolsData['style'] ?? null;



                                $electricaltool->more_details = is_array($electricaltoolsData['moreDetails']) ? implode(', ', $electricaltoolsData['moreDetails']) : $electricaltoolsData['moreDetails'];



                                $electricaltool->save();

                                Electricaltoolsimg::where('electricaltool_id', $electricaltool->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $electricaltoolsimg = new Electricaltoolsimg();
                                    $electricaltoolsimg->electricaltool_id = $electricaltool->id;
                                    $electricaltoolsimg->picture = $largePath;
                                    $electricaltoolsimg->picturesmall = $smallPath;
                                    $electricaltoolsimg->picturesxlarge = $xlargePath;
                                    $electricaltoolsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $electricaltoolsimg->save();
                                }



                break;






            case 'excursions':




                $excursionsData = $request->input('attributes.excursions');




                $excursion = Excursion::where('url', $url)->first();

                                $excursion->user_id = $user->id;
                                $excursion->onlinestore_id = $onlinestore_id;

                                $excursion->title = $title;
                                $excursion->meta_description = $seo;
                                $excursion->price = $price;
                                $excursion->currency = $currency;
                                $excursion->per = $per;
                                $excursion->phone = $phone;

                                $excursion->address = $address;
                                $excursion->city = $city;
                                $excursion->country = $country;
                                $excursion->zip = $zip;
                                $excursion->description = $description;

                                $excursion->picture = $thumb;
                                $excursion->startdate  = $startdate ;
                                $excursion->enddate = $enddate;


                                                                                // QA fields
                                $excursion->questiona   = $questiona;
                                $excursion->answera     = $answera;

                                $excursion->questionb   = $questionb;
                                $excursion->answerb     = $answerb;

                                $excursion->questionc   = $questionc;
                                $excursion->answerc     = $answerc;

                                // Policy fields
                                $excursion->policiea    = $policiea;
                                $excursion->policieb    = $policieb;
                                $excursion->policiec    = $policiec;
                                $excursion->policied    = $policied;

                                 // Highlight fields
                                $excursion->detaila = $detaila;
                                $excursion->answerdetaila  = $answerdetaila;

                                $excursion->detailb = $detailb;
                                $excursion->answerdetailb  = $answerdetailb;

                                $excursion->detailc = $detailc;
                                $excursion->answerdetailc  = $answerdetailc;



                                // Storing additional data from excursionsData

                                  // Storing additional data from excursionsData
                                $excursion->type = $excursionsData['excursionType'] ?? null;
                                $excursion->duration = $excursionsData['duration'] ?? null;
                                $excursion->pickup = $excursionsData['meetingPoint'] ?? null;

                                $excursion->includes = is_array($excursionsData['includes']) ? implode(', ', $excursionsData['includes']) : $excursionsData['includes'];

                                $excursion->not_included = is_array($excursionsData['notIncluded']) ? implode(', ', $excursionsData['notIncluded']) : $excursionsData['notIncluded'];


                                $excursion->max_persons = $excursionsData['groupSize'] ?? null;

                                $excursion->language = is_array($excursionsData['languages']) ? implode(', ', $excursionsData['languages']) : $excursionsData['languages'];



                                $excursion->accessibility = $excursionsData['accessibility'] ?? null;



                                $excursion->more_details = is_array($excursionsData['moreDetails']) ? implode(', ', $excursionsData['moreDetails']) : $excursionsData['moreDetails'];




                                $excursion->save();

                                Excursionsimg::where('excursion_id', $excursion->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $excursionsimg = new Excursionsimg();
                                    $excursionsimg->excursion_id = $excursion->id;
                                    $excursionsimg->picture = $largePath;
                                    $excursionsimg->picturesmall = $smallPath;
                                    $excursionsimg->picturesxlarge = $xlargePath;
                                    $excursionsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $excursionsimg->save();
                                }


                break;






            case 'mechanical-tools':




                $mechanicaltoolsData = $request->input('attributes.mechanicaltools');



                $mechanicaltool = Mechanicaltool::where('url', $url)->first();

                                $mechanicaltool->user_id = $user->id;
                                $mechanicaltool->onlinestore_id = $onlinestore_id;

                                $mechanicaltool->title = $title;
                                $mechanicaltool->meta_description = $seo;
                                $mechanicaltool->price = $price;
                                $mechanicaltool->currency = $currency;
                                $mechanicaltool->per = $per;
                                $mechanicaltool->phone = $phone;

                                $mechanicaltool->address = $address;
                                $mechanicaltool->city = $city;
                                $mechanicaltool->country = $country;
                                $mechanicaltool->zip = $zip;
                                $mechanicaltool->description = $description;

                                $mechanicaltool->picture = $thumb;
                                $mechanicaltool->startdate  = $startdate ;
                                $mechanicaltool->enddate = $enddate;


                                                                                // QA fields
                                $mechanicaltool->questiona   = $questiona;
                                $mechanicaltool->answera     = $answera;

                                $mechanicaltool->questionb   = $questionb;
                                $mechanicaltool->answerb     = $answerb;

                                $mechanicaltool->questionc   = $questionc;
                                $mechanicaltool->answerc     = $answerc;

                                // Policy fields
                                $mechanicaltool->policiea    = $policiea;
                                $mechanicaltool->policieb    = $policieb;
                                $mechanicaltool->policiec    = $policiec;
                                $mechanicaltool->policied    = $policied;


                                // Storing additional data from mechanicaltoolsData
                                $mechanicaltool->tool_type = $mechanicaltoolsData['toolType'] ?? null;
                                $mechanicaltool->condition = $mechanicaltoolsData['condition'] ?? null;
                                $mechanicaltool->power_source = $mechanicaltoolsData['powerSource'] ?? null;
                                $mechanicaltool->voltage = $mechanicaltoolsData['voltage'] ?? null;
                                $mechanicaltool->battery_life = $mechanicaltoolsData['batteryLife'] ?? null;
                                $mechanicaltool->blade_diameter = $mechanicaltoolsData['bladeDiameter'] ?? null;
                                $mechanicaltool->material = $mechanicaltoolsData['material'] ?? null;
                                $mechanicaltool->style = $mechanicaltoolsData['style'] ?? null;
                                $mechanicaltool->cutting_width = $mechanicaltoolsData['cuttingWidth'] ?? null;
                                $mechanicaltool->carburetor_type = $mechanicaltoolsData['carburetorType'] ?? null;



                                $mechanicaltool->more_details = is_array($mechanicaltoolsData['moreDetails']) ? implode(', ', $mechanicaltoolsData['moreDetails']) : $mechanicaltoolsData['moreDetails'];



                                $mechanicaltool->save();

                                Mechanicaltoolsimg::where('mechanicaltool_id', $mechanicaltool->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $mechanicaltoolsimg = new Mechanicaltoolsimg();
                                    $mechanicaltoolsimg->mechanicaltool_id = $mechanicaltool->id;
                                    $mechanicaltoolsimg->picture = $largePath;
                                    $mechanicaltoolsimg->picturesmall = $smallPath;
                                    $mechanicaltoolsimg->picturesxlarge = $xlargePath;
                                    $mechanicaltoolsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $mechanicaltoolsimg->save();
                                }



                break;





            case 'services':



                $servicesData = $request->input('attributes.services');


                $service = Service::where('url', $url)->first();

                                $service->user_id = $user->id;
                                $service->onlinestore_id = $onlinestore_id;

                                $service->title = $title;
                                $service->meta_description = $seo;
                                $service->price = $price;
                                $service->currency = $currency;
                                $service->per = $per;
                                $service->phone = $phone;

                                $service->address = $address;
                                $service->city = $city;
                                $service->country = $country;
                                $service->zip = $zip;
                                $service->description = $description;

                                $service->picture = $thumb;
                                $service->startdate  = $startdate ;
                                $service->enddate = $enddate;


                                                                                // QA fields
                                $service->questiona   = $questiona;
                                $service->answera     = $answera;

                                $service->questionb   = $questionb;
                                $service->answerb     = $answerb;

                                $service->questionc   = $questionc;
                                $service->answerc     = $answerc;

                                // Policy fields
                                $service->policiea    = $policiea;
                                $service->policieb    = $policieb;
                                $service->policiec    = $policiec;
                                $service->policied    = $policied;



                                // Storing additional data from servicesData
                                $service->languages = is_array($servicesData['languages']) ? implode(', ', $servicesData['languages']) : $servicesData['languages'];
                                $service->experience = $servicesData['experience'] ?? null;
                                $service->type_service = $servicesData['type'] ?? null;
                                $service->education = $servicesData['education'] ?? null;
                                $service->delivery_time = $servicesData['deliveryTime'] ?? null;


                                $service->more_details = is_array($servicesData['moreDetails']) ? implode(', ', $servicesData['moreDetails']) : $servicesData['moreDetails'];



                                $service->save();

                                Servicesimg::where('service_id', $service->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $servicesimg = new Servicesimg();
                                    $servicesimg->service_id = $service->id;
                                    $servicesimg->picture = $largePath;
                                    $servicesimg->picturesmall = $smallPath;
                                    $servicesimg->picturesxlarge = $xlargePath;
                                    $servicesimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $servicesimg->save();
                                }


                break;





            case 'boats':




                $boatsData = $request->input('attributes.boats');

                $boat = Boat::where('url', $url)->first();

                                $boat->user_id = $user->id;

                                $boat->onlinestore_id = $onlinestore_id;

                                $boat->title = $title;
                                $boat->meta_description = $seo;
                                $boat->price = $price;
                                $boat->currency = $currency;
                                $boat->per = $per;
                                $boat->phone = $phone;

                                $boat->address = $address;
                                $boat->city = $city;
                                $boat->country = $country;
                                $boat->zip = $zip;
                                $boat->description = $description;

                                $boat->picture = $thumb;
                                $boat->startdate  = $startdate ;
                                $boat->enddate = $enddate;


                                                                                // QA fields
                                $boat->questiona   = $questiona;
                                $boat->answera     = $answera;

                                $boat->questionb   = $questionb;
                                $boat->answerb     = $answerb;

                                $boat->questionc   = $questionc;
                                $boat->answerc     = $answerc;

                                // Policy fields
                                $boat->policiea    = $policiea;
                                $boat->policieb    = $policieb;
                                $boat->policiec    = $policiec;
                                $boat->policied    = $policied;



                                // Storing additional data from boatsData
                                $boat->boat_type = $boatsData['boatsType'] ?? null;
                                $boat->capacity = $boatsData['cruiseCapacity'] ?? null;
                                $boat->cabins = $boatsData['numberOfCabins'] ?? null;
                                $boat->berths_in_cabin = $boatsData['berthsInCabin'] ?? null;
                                $boat->cruising_time = $boatsData['dailyCruisingTime'] ?? null;
                                $boat->length = $boatsData['length'] ?? null;
                                $boat->security = is_array($boatsData['security']) ? implode(', ', $boatsData['security']) : $boatsData['security'];
                                $boat->navigation = is_array($boatsData['navigation']) ? implode(', ', $boatsData['navigation']) : $boatsData['navigation'];
                                $boat->kitchen_equipment = is_array($boatsData['kitchenEquipment']) ? implode(', ', $boatsData['kitchenEquipment']) : $boatsData['kitchenEquipment'];


                                $boat->more_details = is_array($boatsData['moreDetails']) ? implode(', ', $boatsData['moreDetails']) : $boatsData['moreDetails'];



                                $boat->save();

                                Boatsimg::where('boat_id', $boat->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $boatsimg = new Boatsimg();
                                    $boatsimg->boat_id = $boat->id;
                                    $boatsimg->picture = $largePath;
                                    $boatsimg->picturesmall = $smallPath;
                                    $boatsimg->picturesxlarge = $xlargePath;
                                    $boatsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $boatsimg->save();
                                }


                break;






            case 'caravans':



                $caravansData = $request->input('attributes.caravans');


                $caravan = Caravan::where('url', $url)->first();

                                $caravan->user_id = $user->id;
                                $caravan->onlinestore_id = $onlinestore_id;

                                $caravan->title = $title;
                                $caravan->meta_description = $seo;
                                $caravan->price = $price;
                                $caravan->currency = $currency;
                                $caravan->per = $per;
                                $caravan->phone = $phone;

                                $caravan->address = $address;
                                $caravan->city = $city;
                                $caravan->country = $country;
                                $caravan->zip = $zip;
                                $caravan->description = $description;

                                $caravan->picture = $thumb;
                                $caravan->startdate  = $startdate ;
                                $caravan->enddate = $enddate;


                                                                                // QA fields
                                $caravan->questiona   = $questiona;
                                $caravan->answera     = $answera;

                                $caravan->questionb   = $questionb;
                                $caravan->answerb     = $answerb;

                                $caravan->questionc   = $questionc;
                                $caravan->answerc     = $answerc;

                                // Policy fields
                                $caravan->policiea    = $policiea;
                                $caravan->policieb    = $policieb;
                                $caravan->policiec    = $policiec;
                                $caravan->policied    = $policied;



                                // Storing additional data from caravansData
                                $caravan->gearbox = $caravansData['gearbox'] ?? null;


                                $caravan->model = $caravansData['model'] ?? null;
                                $caravan->bedlinen = $caravansData['sleepingSpaces'] ?? null;
                                $caravan->minimum_age = $caravansData['pets'] ?? null;
                                $caravan->year = $caravansData['insurance'] ?? null;


                                $caravan->fuel_type = $caravansData['fuelType'] ?? null;
                                $caravan->kitchen_equipment = is_array($caravansData['kitchenEquipment']) ? implode(', ', $caravansData['kitchenEquipment']) : $caravansData['kitchenEquipment'];
                                $caravan->toilet = $caravansData['toilet'] ?? null;
                                $caravan->furniture = is_array($caravansData['furniture']) ? implode(', ', $caravansData['furniture']) : $caravansData['furniture'];
                                $caravan->accessories = is_array($caravansData['accessories']) ? implode(', ', $caravansData['accessories']) : $caravansData['accessories'];


                                $caravan->more_details = is_array($caravansData['moreDetails']) ? implode(', ', $caravansData['moreDetails']) : $caravansData['moreDetails'];



                                $caravan->save();

                                Caravansimg::where('caravan_id', $caravan->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $caravansimg = new Caravansimg();
                                    $caravansimg->caravan_id = $caravan->id;
                                    $caravansimg->picture = $largePath;
                                    $caravansimg->picturesmall = $smallPath;
                                    $caravansimg->picturesxlarge = $xlargePath;
                                    $caravansimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $caravansimg->save();
                                }


                break;





            case 'cars':



                $carsData = $request->input('attributes.cars');




                $car = Car::where('url', $url)->first();

                                $car->user_id = $user->id;
                                $car->onlinestore_id = $onlinestore_id;

                                $car->title = $title;
                                $car->meta_description = $seo;
                                $car->price = $price;
                                $car->currency = $currency;
                                $car->per = $per;
                                $car->phone = $phone;

                                $car->address = $address;
                                $car->city = $city;
                                $car->country = $country;
                                $car->zip = $zip;
                                $car->description = $description;

                                $car->picture = $thumb;
                                $car->startdate  = $startdate ;
                                $car->enddate = $enddate;


                                                                                // QA fields
                                $car->questiona   = $questiona;
                                $car->answera     = $answera;

                                $car->questionb   = $questionb;
                                $car->answerb     = $answerb;

                                $car->questionc   = $questionc;
                                $car->answerc     = $answerc;

                                // Policy fields
                                $car->policiea    = $policiea;
                                $car->policieb    = $policieb;
                                $car->policiec    = $policiec;
                                $car->policied    = $policied;



                                // Storing additional data from carsData
                                $car->transmission = $carsData['transmission'] ?? null;

                                $car->model = $carsData['model'] ?? null;
                                $car->year = $carsData['insurance'] ?? null;

                                $car->fuel_type = $carsData['fuelType'] ?? null;
                                $car->number_of_doors = $carsData['numberOfDoors'] ?? null;
                                $car->condition = $carsData['condition'] ?? null;
                                $car->more_details = is_array($carsData['moreDetails']) ? implode(', ', $carsData['moreDetails']) : $carsData['moreDetails'];
                                $car->seats = $carsData['seats'] ?? null;




                                $car->save();

                                Carsimg::where('car_id', $car->id)->delete();



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $carsimg = new Carsimg();
                                    $carsimg->car_id = $car->id;
                                    $carsimg->picture = $largePath;
                                    $carsimg->picturesmall = $smallPath;
                                    $carsimg->picturesxlarge = $xlargePath;
                                    $carsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $carsimg->save();
                                }



                break;






            case 'motorcycles':




                $motosData = $request->input('attributes.motos');




                $moto = Moto::where('url', $url)->first();

                                $moto->user_id = $user->id;
                                $moto->onlinestore_id = $onlinestore_id;

                                $moto->title = $title;
                                $moto->meta_description = $seo;
                                $moto->price = $price;
                                $moto->currency = $currency;
                                $moto->per = $per;
                                $moto->phone = $phone;

                                $moto->address = $address;
                                $moto->city = $city;
                                $moto->country = $country;
                                $moto->zip = $zip;
                                $moto->description = $description;

                                $moto->picture = $thumb;
                                $moto->startdate  = $startdate ;
                                $moto->enddate = $enddate;


                                                                                // QA fields
                                $moto->questiona   = $questiona;
                                $moto->answera     = $answera;

                                $moto->questionb   = $questionb;
                                $moto->answerb     = $answerb;

                                $moto->questionc   = $questionc;
                                $moto->answerc     = $answerc;

                                // Policy fields
                                $moto->policiea    = $policiea;
                                $moto->policieb    = $policieb;
                                $moto->policiec    = $policiec;
                                $moto->policied    = $policied;



                                // Storing additional data from motosData
                                $moto->condition = $motosData['condition'] ?? null;
                                $moto->brand_name = $motosData['brand'] ?? null;
                                $moto->children_price = $motosData['motoTypes'] ?? null;
                                $moto->gearbox = $motosData['gearbox'] ?? null;
                                $moto->insurance = $motosData['insurance'] ?? null;
                                $moto->power = $motosData['power'] ?? null;
                                $moto->speed = $motosData['speed'] ?? null;
                                $moto->toolkit = $motosData['toolkit'] ?? null;
                                $moto->intercom = $motosData['intercom'] ?? null;


                                $moto->more_details = is_array($motosData['moreDetails']) ? implode(', ', $motosData['moreDetails']) : $motosData['moreDetails'];



                                $moto->save();

                                Motosimg::where('moto_id', $moto->id)->delete();



                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $motosimg = new Motosimg();
                                    $motosimg->moto_id = $moto->id;
                                    $motosimg->picture = $largePath;
                                    $motosimg->picturesmall = $smallPath;
                                    $motosimg->picturesxlarge = $xlargePath;
                                    $motosimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $motosimg->save();
                                }



                break;





            case 'scooters':





                $scootersData = $request->input('attributes.scooters');



                $scooter = Scooter::where('url', $url)->first();

                                $scooter->user_id = $user->id;
                                $scooter->onlinestore_id = $onlinestore_id;

                                $scooter->title = $title;
                                $scooter->meta_description = $seo;
                                $scooter->price = $price;
                                $scooter->currency = $currency;
                                $scooter->per = $per;
                                $scooter->phone = $phone;

                                $scooter->address = $address;
                                $scooter->city = $city;
                                $scooter->country = $country;
                                $scooter->zip = $zip;
                                $scooter->description = $description;

                                $scooter->picture = $thumb;
                                $scooter->startdate  = $startdate ;
                                $scooter->enddate = $enddate;



                                                                                // QA fields
                                $scooter->questiona   = $questiona;
                                $scooter->answera     = $answera;

                                $scooter->questionb   = $questionb;
                                $scooter->answerb     = $answerb;

                                $scooter->questionc   = $questionc;
                                $scooter->answerc     = $answerc;

                                // Policy fields
                                $scooter->policiea    = $policiea;
                                $scooter->policieb    = $policieb;
                                $scooter->policiec    = $policiec;
                                $scooter->policied    = $policied;




                                // Storing additional data from scootersData
                                $scooter->condition = $scootersData['condition'] ?? null;

                                $scooter->model = $scootersData['model'] ?? null;
                                $scooter->weight_capacity = $scootersData['power'] ?? null;
                                $scooter->maximum_speed = $scootersData['speed'] ?? null;


                                $scooter->more_details = is_array($scootersData['moreDetails']) ? implode(', ', $scootersData['moreDetails']) : $scootersData['moreDetails'];



                                $scooter->save();

                                Scootersimg::where('scooter_id', $scooter->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $scootersimg = new Scootersimg();
                                    $scootersimg->scooter_id = $scooter->id;
                                    $scootersimg->picture = $largePath;
                                    $scootersimg->picturesmall = $smallPath;
                                    $scootersimg->picturesxlarge = $xlargePath;
                                    $scootersimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $scootersimg->save();
                                }



                break;






            case 'airport-taxis':




                $taxiaeroportsData = $request->input('attributes.taxiaeroports');



                $taxiaeroport = Taxiaeroport::where('url', $url)->first();

                                $taxiaeroport->user_id = $user->id;
                                $taxiaeroport->onlinestore_id = $onlinestore_id;

                                $taxiaeroport->title = $title;
                                $taxiaeroport->meta_description = $seo;
                                $taxiaeroport->price = $price;
                                $taxiaeroport->currency = $currency;
                                $taxiaeroport->per = $per;
                                $taxiaeroport->phone = $phone;

                                $taxiaeroport->address = $address;
                                $taxiaeroport->city = $city;
                                $taxiaeroport->country = $country;
                                $taxiaeroport->zip = $zip;
                                $taxiaeroport->description = $description;

                                $taxiaeroport->picture = $thumb;
                                $taxiaeroport->startdate  = $startdate ;
                                $taxiaeroport->enddate = $enddate;


                                                                                // QA fields
                                $taxiaeroport->questiona   = $questiona;
                                $taxiaeroport->answera     = $answera;

                                $taxiaeroport->questionb   = $questionb;
                                $taxiaeroport->answerb     = $answerb;

                                $taxiaeroport->questionc   = $questionc;
                                $taxiaeroport->answerc     = $answerc;

                                // Policy fields
                                $taxiaeroport->policiea    = $policiea;
                                $taxiaeroport->policieb    = $policieb;
                                $taxiaeroport->policiec    = $policiec;
                                $taxiaeroport->policied    = $policied;



                                // Storing additional data from taxiaeroportsData

                                $taxiaeroport->model = $taxiaeroportsData['model'] ?? null;
                                $taxiaeroport->brand_name = $taxiaeroportsData['driverName'] ?? null;
                                $taxiaeroport->year = $taxiaeroportsData['vehicleNumber'] ?? null;
                                $taxiaeroport->detailc = $taxiaeroportsData['driverContact'] ?? null;
                                $taxiaeroport->answerdetailc = $taxiaeroportsData['taxiType'] ?? null;


                                $taxiaeroport->passengers = $taxiaeroportsData['passengers'] ?? null;
                                $taxiaeroport->luggage = $taxiaeroportsData['luggage'] ?? null;
                                $taxiaeroport->storage = $taxiaeroportsData['storage'] ?? null;


                                $taxiaeroport->more_details = is_array($taxiaeroportsData['moreDetails']) ? implode(', ', $taxiaeroportsData['moreDetails']) : $taxiaeroportsData['moreDetails'];



                                $taxiaeroport->save();
                                Taxiaeroportsimg::where('taxiaeroport_id', $taxiaeroport->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $taxiaeroportsimg = new Taxiaeroportsimg();
                                    $taxiaeroportsimg->taxiaeroport_id = $taxiaeroport->id;
                                    $taxiaeroportsimg->picture = $largePath;
                                    $taxiaeroportsimg->picturesmall = $smallPath;
                                    $taxiaeroportsimg->picturesxlarge = $xlargePath;
                                    $taxiaeroportsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $taxiaeroportsimg->save();
                                }



                break;





            case 'transportation':




                $transportationsData = $request->input('attributes.transportations');



                $transportation = Transportation::where('url', $url)->first();

                                $transportation->user_id = $user->id;
                                $transportation->onlinestore_id = $onlinestore_id;

                                $transportation->title = $title;
                                $transportation->meta_description = $seo;
                                $transportation->price = $price;
                                $transportation->currency = $currency;
                                $transportation->per = $per;
                                $transportation->phone = $phone;

                                $transportation->address = $address;
                                $transportation->city = $city;
                                $transportation->country = $country;
                                $transportation->zip = $zip;
                                $transportation->description = $description;

                                $transportation->picture = $thumb;
                                $transportation->startdate  = $startdate ;
                                $transportation->enddate = $enddate;


                                                                                // QA fields
                                $transportation->questiona   = $questiona;
                                $transportation->answera     = $answera;

                                $transportation->questionb   = $questionb;
                                $transportation->answerb     = $answerb;

                                $transportation->questionc   = $questionc;
                                $transportation->answerc     = $answerc;

                                // Policy fields
                                $transportation->policiea    = $policiea;
                                $transportation->policieb    = $policieb;
                                $transportation->policiec    = $policiec;
                                $transportation->policied    = $policied;



                                $transportation->model = $transportationsData['model'] ?? null;
                                $transportation->food_allowed = $transportationsData['driverName'] ?? null;
                                $transportation->year = $transportationsData['vehicleNumber'] ?? null;
                                $transportation->type = $transportationsData['type'] ?? null;


                                $transportation->passengers = $transportationsData['passengers'] ?? null;
                                $transportation->luggage = $transportationsData['luggage'] ?? null;
                                $transportation->condition = $transportationsData['condition'] ?? null;
                                $transportation->duration = is_array($transportationsData['duration']) ? implode(', ', $transportationsData['duration']) : $transportationsData['duration'];
                                $transportation->gearbox = $transportationsData['gearbox'] ?? null;


                                $transportation->more_details = is_array($transportationsData['moreDetails']) ? implode(', ', $transportationsData['moreDetails']) : $transportationsData['moreDetails'];




                                $transportation->save();

                                Transportationsimg::where('transportation_id', $transportation->id)->delete();





                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $transportationsimg = new Transportationsimg();
                                    $transportationsimg->transportation_id = $transportation->id;
                                    $transportationsimg->picture = $largePath;
                                    $transportationsimg->picturesmall = $smallPath;
                                    $transportationsimg->picturesxlarge = $xlargePath;
                                    $transportationsimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $transportationsimg->save();
                                }


                break;







            case 'bicycles':




                $velosData = $request->input('attributes.velos');

                $velo = Velo::where('url', $url)->first();

                                $velo->user_id = $user->id;
                                $velo->onlinestore_id = $onlinestore_id;

                                $velo->title = $title;
                                $velo->meta_description = $seo;
                                $velo->price = $price;
                                $velo->currency = $currency;
                                $velo->phone = $phone;
                                $velo->per = $per;
                                $velo->address = $address;
                                $velo->city = $city;
                                $velo->country = $country;
                                $velo->zip = $zip;
                                $velo->description = $description;

                                $velo->picture = $thumb;
                                $velo->startdate  = $startdate ;
                                $velo->enddate = $enddate;


                                                                                // QA fields
                                $velo->questiona   = $questiona;
                                $velo->answera     = $answera;

                                $velo->questionb   = $questionb;
                                $velo->answerb     = $answerb;

                                $velo->questionc   = $questionc;
                                $velo->answerc     = $answerc;

                                // Policy fields
                                $velo->policiea    = $policiea;
                                $velo->policieb    = $policieb;
                                $velo->policiec    = $policiec;
                                $velo->policied    = $policied;



                                $velo->bike_type = $velosData['bikeType'] ?? null;
                                $velo->seatpost = $velosData['seatpost'] ?? null;
                                $velo->storage = is_array($velosData['storage']) ? implode(', ', $velosData['storage']) : $velosData['storage'];

                                $velo->condition = $velosData['condition'] ?? null;
                                $velo->fork = $velosData['fork'] ?? null;
                                $velo->gear = $velosData['gear'] ?? null;

                                $velo->more_details = is_array($velosData['moreDetails']) ? implode(', ', $velosData['moreDetails']) : $velosData['moreDetails'];



                                $velo->save();

                                Velosimg::where('velo_id', $velo->id)->delete();




                                foreach ($imagePathslarge as $index => $largePath) {

                                    $smallPath = $imagePathssmall[$index];
                                    $xlargePath = $imagePathsxlarge[$index];


                                    $velosimg = new Velosimg();
                                    $velosimg->velo_id = $velo->id;
                                    $velosimg->picture = $largePath;
                                    $velosimg->picturesmall = $smallPath;
                                    $velosimg->picturesxlarge = $xlargePath;
                                    $velosimg->alttext = "{$title} - {$category} for rent in {$city} - RENTS.ma" ;

                                    $velosimg->save();
                                }



                break;






            default:
                // Default code
                break;
        }


        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'category' => $listing->category,
                    'user_id' => $listing->user_id,
                    'created_at' => $listing->created_at,
                    'updated_at' => $listing->updated_at,
                ],
                'relationships' => [
                    'user' => [
                        'data' => [
                            'type' => 'users',
                            'id' => $user->id,
                        ],
                    ],
                ],
            ]
        ], 201); // 201 Created status code
    }


    public function deleteListing(Request $request, $id)
    {

        $listing = Listing::find($id);



        $category = $listing->category;
        $url = $listing->url;



        if ($listing) {

            switch ($category) {



                case 'surf':
                    $listingcategory = Surf::where('url', $url)->first();
                    break;

                case 'cameras':
                    $listingcategory = Camera::where('url', $url)->first();
                    break;


                case 'tours':
                    $listingcategory = Tour::where('url', $url)->first();
                    break;
                case 'excursions':
                    $listingcategory = Excursion::where('url', $url)->first();
                    break;



                case 'apartments':
                    $listingcategory = Apartment::where('url', $url)->first();



                    break;

                case 'riads':
                    $listingcategory = Riad::where('url', $url)->first();
                    break;

                case 'villas':
                    $listingcategory = Villa::where('url', $url)->first();
                    break;
                case 'activities':
                    $listingcategory = Activity::where('url', $url)->first();
                    break;


                case 'electrical-tools':
                    $listingcategory = Electricaltool::where('url', $url)->first();
                    break;

                case 'mechanical-tools':
                    $listingcategory = Mechanicaltool::where('url', $url)->first();
                    break;

                case 'services':
                    $listingcategory = Service::where('url', $url)->first();
                    break;
                case 'boats':
                    $listingcategory = Boat::where('url', $url)->first();
                    break;

                case 'caravans':
                    $listingcategory = Caravan::where('url', $url)->first();
                    break;
                case 'cars':
                    $listingcategory = Car::where('url', $url)->first();
                    break;

                case 'motorcycles':
                    $listingcategory = Moto::where('url', $url)->first();
                    break;
                case 'scooters':
                    $listingcategory = Scooter::where('url', $url)->first();
                    break;
                case 'airport-taxis':
                    $listingcategory = Taxiaeroport::where('url', $url)->first();
                    break;
                case 'transportation':
                    $listingcategory = Transportation::where('url', $url)->first();
                    break;
                case 'bicycles':
                    $listingcategory = Velo::where('url', $url)->first();
                    break;
                default:
                    $listingcategory = null;
            }




                    $images = $listingcategory->servicesimg;
                    if ($images) {
                        foreach ($images as $image) {


                            Storage::disk('spaces')->delete('storage/listinglarge/' . $image->picture);
                            Storage::disk('spaces')->delete('storage/listingsmall/' . $image->picturesmall);
                            Storage::disk('spaces')->delete('storage/listingxlarge/' . $image->picturesxlarge);


                        }

                        // Delete the image records from the database
                        $listingcategory->servicesimg()->delete();
                    }





                $listing->delete();



                if ($listingcategory) {

                    $listingcategory->delete();
                }

                return response()->json(['message' => 'Listing deleted successfully'], 200);
        }


        return response()->json(['message' => 'Listing not found'], 404);
    }





}

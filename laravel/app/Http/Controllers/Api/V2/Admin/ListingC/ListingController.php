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













use App\Models\Tour  ;

use App\Models\Excursion  ;






















use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;
















use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;





use App\Models\Listingsimg;






class ListingController extends JsonApiController
{




    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $listings = Listing::where('user_id', $user->id)->orderBy('created_at', 'desc')->get();


        // Ensure JSON:API compliance
        return response()->json([
            'data' => $listings->map(function ($listing) use ($user) {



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

            $manager = new ImageManager(new Driver());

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


                        unlink($fileNamelarge);
                        unlink($fileNamexlarge);
                        unlink($fileNamesmall);


                    } catch (\Exception $e) {
                        Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                    }
                }
            }






            /*if ($request->hasFile('data.attributes.images')) {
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
            }*/






        $description = $request->input('data.attributes.description');
        $title = $request->input('data.attributes.title');
        $seo = $request->input('data.attributes.seo');
        $address = $request->input('data.attributes.address');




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


                                $surf->brand = $surfsData['brand'] ?? null;
                                $surf->type = $surfsData['type'] ?? null;
                                $surf->board_type = $surfsData['board_type'] ?? null;


                                $surf->board_size = $surfsData['board_size'] ?? null;
                                $surf->volume = $surfsData['volume'] ?? null;
                                $surf->fin_system = $surfsData['fin_system'] ?? null;
                                $surf->wetsuit = $surfsData['wetsuit'] ?? null;
                                $surf->accessories = $surfsData['accessories'] ?? null;
                                $surf->condition = $surfsData['condition'] ?? null;
                                $surf->includes = $surfsData['includes'] ?? null;
                                $surf->more_details = $surfsData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,


                                ]);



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





                break;











            case 'tours':


                $toursData = $request->input('data.attributes.tours');

                                $tour = new Tour();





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



                                $tour->type = $toursData['type'] ?? null;
                                $tour->duration = $toursData['duration'] ?? null;
                                $tour->pickup = $toursData['pickup'] ?? null;
                                $tour->max_persons = $toursData['max_persons'] ?? null;
                                $tour->includes = $toursData['includes'] ?? null;
                                $tour->not_included = $toursData['not_included'] ?? null;
                                $tour->bring = $toursData['bring'] ?? null;
                                $tour->accessibility = $toursData['accessibility'] ?? null;
                                $tour->language = $toursData['language'] ?? null;
                                $tour->cancellation = $toursData['cancellation'] ?? null;
                                $tour->insurance = $toursData['insurance'] ?? null;
                                $tour->more_details = $toursData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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





                break;







            case 'apartments':


                $apartmentsData = $request->input('data.attributes.apartments');



                                $apartment = new Apartment();


                                $apartment->rooms = $apartmentsData['rooms'] ?? null;
                                $apartment->living_rooms = $apartmentsData['living_rooms'] ?? null;

                                $apartment->surface = $apartmentsData['surface'] ?? null;
                                $apartment->floors = $apartmentsData['floors'] ?? null;
                                $apartment->bedrooms = $apartmentsData['bedrooms'] ?? null;

                                $apartment->bathrooms = $apartmentsData['bathrooms'] ?? null;
                                $apartment->security_system = $apartmentsData['security_system'] ?? null;

                                $apartment->equipped_kitchen = $apartmentsData['equipped_kitchen'] ?? null;
                                $apartment->view = $apartmentsData['view'] ?? null;
                                $apartment->amenities = $apartmentsData['amenities'] ?? null;


                                $apartment->services = $apartmentsData['services'] ?? null;
                                $apartment->facilities = $apartmentsData['facilities'] ?? null;

                                $apartment->more_details = $apartmentsData['more_details'] ?? null;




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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);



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





                break;






            case 'riads':




                $riadsData = $request->input('data.attributes.riads');


                                $riad = new Riad();




                                $riad->rooms = $riadsData['rooms'] ?? null;


                                $riad->living_rooms = $riadsData['living_rooms'] ?? null;
                                $riad->floors = $riadsData['floors'] ?? null;
                                $riad->surface = $riadsData['surface'] ?? null;

                                $riad->bedrooms = $riadsData['bedrooms'] ?? null;
                                $riad->bathrooms = $riadsData['bathrooms'] ?? null;




                                $riad->security_system = $riadsData['security_system'] ?? null;
                                $riad->equipped_kitchen = $riadsData['equipped_kitchen'] ?? null;
                                $riad->view = $riadsData['view'] ?? null;

                                $riad->services = $riadsData['services'] ?? null;
                                $riad->amenities = $riadsData['amenities'] ?? null;





                                $riad->facilities = $riadsData['facilities'] ?? null;
                                $riad->more_details = $riadsData['more_details'] ?? null;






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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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





                break;






            case 'villas':




                $villasData = $request->input('data.attributes.villas');

                                $villa = new Villa();


                                $villa->rooms = $villasData['rooms'] ?? null;

                                $villa->living_rooms = $villasData['living_rooms'] ?? null;


                                $villa->surface = $villasData['surface'] ?? null;
                                $villa->floors = $villasData['floors'] ?? null;
                                $villa->bedrooms = $villasData['bedrooms'] ?? null;
                                $villa->bathrooms = $villasData['bathrooms'] ?? null;

                                $villa->security_system = $villasData['security_system'] ?? null;

                                $villa->equipped_kitchen = $villasData['equipped_kitchen'] ?? null;


                                $villa->view = $villasData['view'] ?? null;
                                $villa->amenities = $villasData['amenities'] ?? null;
                                $villa->facilities = $villasData['facilities'] ?? null;
                                $villa->services = $villasData['services'] ?? null;
                                $villa->more_details = $villasData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);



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





                break;






            case 'activities':



                $activitiesData = $request->input('data.attributes.activities');


                                $activity = new Activity();


                                // Highlight fields
                                $activity->detaila = $detaila;
                                $activity->answerdetaila  = $answerdetaila;

                                $activity->detailb = $detailb;
                                $activity->answerdetailb  = $answerdetailb;

                                $activity->detailc = $detailc;
                                $activity->answerdetailc  = $answerdetailc;





                                $activity->type = $activitiesData['type'] ?? null;
                                $activity->duration = $activitiesData['duration'] ?? null;
                                $activity->includes = $activitiesData['includes'] ?? null;
                                $activity->not_included = $activitiesData['not_included'] ?? null;
                                $activity->accessibility = $activitiesData['accessibility'] ?? null;
                                $activity->age_requirement = $activitiesData['age_requirement'] ?? null;
                                $activity->language = $activitiesData['language'] ?? null;
                                $activity->cancellation = $activitiesData['cancellation'] ?? null;
                                $activity->equipment = $activitiesData['equipment'] ?? null;
                                $activity->monitor = $activitiesData['monitor'] ?? null;
                                $activity->insurance = $activitiesData['insurance'] ?? null;
                                $activity->more_details = $activitiesData['more_details'] ?? null;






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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);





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





                break;






            case 'excursions':




                $excursionsData = $request->input('data.attributes.excursions');




                                $excursion = new Excursion();

                                  // Highlight fields
                                $excursion->detaila = $detaila;
                                $excursion->answerdetaila  = $answerdetaila;

                                $excursion->detailb = $detailb;
                                $excursion->answerdetailb  = $answerdetailb;

                                $excursion->detailc = $detailc;
                                $excursion->answerdetailc  = $answerdetailc;


                                $excursion->type = $excursionsData['type'] ?? null;
                                $excursion->duration = $excursionsData['duration'] ?? null;
                                $excursion->pickup = $excursionsData['pickup'] ?? null;

                                $excursion->equipment = $excursionsData['equipment'] ?? null;

                                $excursion->insurance = $excursionsData['insurance'] ?? null;




                                $excursion->age_requirement = $excursionsData['age_requirement'] ?? null;
                                $excursion->accessibility = $excursionsData['accessibility'] ?? null;
                                $excursion->language = $excursionsData['language'] ?? null;

                                $excursion->cancellation = $excursionsData['cancellation'] ?? null;

                                $excursion->max_persons = $excursionsData['max_persons'] ?? null;



                                $excursion->includes = $excursionsData['includes'] ?? null;
                                $excursion->not_included = $excursionsData['not_included'] ?? null;

                                $excursion->more_details = $excursionsData['more_details'] ?? null;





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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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




                break;







            case 'services':



                $servicesData = $request->input('data.attributes.services');


                                $service = new Service();



                                $service->type = $servicesData['type'] ?? null;
                                $service->experience = $servicesData['experience'] ?? null;
                                $service->education = $servicesData['education'] ?? null;
                                $service->package = $servicesData['package'] ?? null;

                                $service->delivery_time = $servicesData['delivery_time'] ?? null;
                                $service->certification = $servicesData['certification'] ?? null;
                                $service->languages = $servicesData['languages'] ?? null;

                                $service->availability = $servicesData['availability'] ?? null;
                                $service->more_details = $servicesData['more_details'] ?? null;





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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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



                break;





            case 'boats':




                $boatsData = $request->input('data.attributes.boats');

                                $boat = new Boat();




                                // Storing additional data from boatsData
                                $boat->brand = $boatsData['brand'] ?? null;
                                $boat->type = $boatsData['type'] ?? null;
                                $boat->capacity = $boatsData['capacity'] ?? null;
                                $boat->cabins = $boatsData['cabins'] ?? null;
                                $boat->bathrooms = $boatsData['bathrooms'] ?? null;
                                $boat->length = $boatsData['length'] ?? null;
                                $boat->cruising_time = $boatsData['cruising_time'] ?? null;
                                $boat->security = $boatsData['security'] ?? null;
                                $boat->kitchen_equipment = $boatsData['kitchen_equipment'] ?? null;


                                $boat->more_details = $boatsData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);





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



                break;






            case 'caravans':



                $caravansData = $request->input('data.attributes.caravans');


                                $caravan = new Caravan();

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


                                $caravan->more_details = is_array($caravansData['more_details']) ? implode(', ', $caravansData['more_details']) : $caravansData['more_details'];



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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



                break;





            case 'cars':



                $carsData = $request->input('data.attributes.cars');




                                $car = new Car();


                                $car->brand = $carsData['brand'] ?? null;
                                $car->model = $carsData['model'] ?? null;
                                $car->year = $carsData['year'] ?? null;

                                $car->transmission = $carsData['transmission'] ?? null;

                                $car->seats = $carsData['seats'] ?? null;

                                $car->fuel = $carsData['fuel'] ?? null;

                                $car->insurance = $carsData['insurance'] ?? null;

                                $car->amenities = $carsData['amenities'] ?? null;

                                $car->more_details = $carsData['more_details'] ?? null;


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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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




                break;





            case 'motorcycles':




                $motosData = $request->input('data.attributes.motos');




                                $moto = new Moto();


                                $moto->brand = $motosData['brand'] ?? null;
                                $moto->model = $motosData['model'] ?? null;
                                $moto->type = $motosData['type'] ?? null;
                                $moto->transmission = $motosData['transmission'] ?? null;
                                $moto->autonomy = $motosData['autonomy'] ?? null;
                                $moto->fuel = $motosData['fuel'] ?? null;
                                $moto->clothing = $motosData['clothing'] ?? null;
                                $moto->insurance = $motosData['insurance'] ?? null;
                                $moto->more_details = $motosData['more_details'] ?? null; // Now handles direct string input flawlessly

                                // 2. NUMERIC DATA TYPE CASTING
                                // Cleanly casts strings into integers for your unsignedSmallInteger columns
                                $moto->year = isset($motosData['year']) && $motosData['year'] !== '' ? (int)$motosData['year'] : null;
                                $moto->speed = isset($motosData['speed']) && $motosData['speed'] !== '' ? (int)$motosData['speed'] : null;
                                $moto->engine = isset($motosData['engine']) && $motosData['engine'] !== '' ? (int)$motosData['engine'] : null;

                                // 3. BOOLEAN DATA FLAGGING
                                // Validates and stores the checkbox states securely as 0 or 1
                                $moto->includes_top_box = filter_var($motosData['includes_top_box'] ?? false, FILTER_VALIDATE_BOOLEAN);
                                $moto->has_surf_rack = filter_var($motosData['has_surf_rack'] ?? false, FILTER_VALIDATE_BOOLEAN);
                                $moto->requires_motorcycle_license = filter_var($motosData['requires_motorcycle_license'] ?? false, FILTER_VALIDATE_BOOLEAN);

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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);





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




                break;





            case 'scooters':





                $scootersData = $request->input('data.attributes.scooters');



                                $scooter = new Scooter();


                                $scooter->brand = $scootersData['brand'] ?? null;


                                $scooter->model = $scootersData['model'] ?? null;

                                $scooter->year = $scootersData['year'] ?? null;


                                $scooter->transmission = $scootersData['transmission'] ?? null;
                                $scooter->autonomy = $scootersData['autonomy'] ?? null;
                                $scooter->fuel = $scootersData['fuel'] ?? null;
                                $scooter->charging_time = $scootersData['charging_time'] ?? null;

                                $scooter->speed = $scootersData['speed'] ?? null;


                                $scooter->more_details = $scootersData['more_details'] ?? null;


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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);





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



                break;






            case 'airport-taxis':




                $taxiaeroportsData = $request->input('data.attributes.taxiaeroports');



                                $taxiaeroport = new Taxiaeroport();



                                $taxiaeroport->brand = $taxiaeroportsData['brand'] ?? null;

                                $taxiaeroport->model = $taxiaeroportsData['model'] ?? null;
                                $taxiaeroport->type = $taxiaeroportsData['type'] ?? null;

                                $taxiaeroport->driver_name = $taxiaeroportsData['driver_name'] ?? null;

                                $taxiaeroport->driver_contact = $taxiaeroportsData['driver_contact'] ?? null;

                                $taxiaeroport->passengers = $taxiaeroportsData['passengers'] ?? null;
                                $taxiaeroport->luggage = $taxiaeroportsData['luggage'] ?? null;
                                $taxiaeroport->storage = $taxiaeroportsData['storage'] ?? null;

                                $taxiaeroport->language = $taxiaeroportsData['language'] ?? null;
                                $taxiaeroport->more_details = $taxiaeroportsData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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



                break;





            case 'transportation':




                $transportationsData = $request->input('data.attributes.transportations');



                                $transportation = new Transportation();


                                $transportation->brand = $transportationsData['brand'] ?? null;
                                $transportation->model = $transportationsData['model'] ?? null;
                                $transportation->year = $transportationsData['year'] ?? null;
                                $transportation->type = $transportationsData['type'] ?? null;


                                $transportation->passengers = $transportationsData['passengers'] ?? null;
                                $transportation->luggage = $transportationsData['luggage'] ?? null;
                                $transportation->duration = $transportationsData['duration'] ?? null;
                                $transportation->driver_name = $transportationsData['driver_name'] ?? null;

                                $transportation->driver_contact = $transportationsData['driver_contact'] ?? null;
                                $transportation->language = $transportationsData['language'] ?? null;
                                $transportation->amenities = $transportationsData['amenities'] ?? null;
                                $transportation->more_details = $transportationsData['more_details'] ?? null;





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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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



                break;







            case 'bicycles':




                $velosData = $request->input('data.attributes.velos');

                                $velo = new Velo();

                                $velo->brand = $velosData['brand'] ?? null;
                                $velo->type = $velosData['type'] ?? null;
                                $velo->propulsion = $velosData['propulsion'] ?? null;
                                $velo->autonomy = $velosData['autonomy'] ?? null;
                                $velo->battery_capacity = $velosData['battery_capacity'] ?? null;

                                $velo->seatpost = $velosData['seatpost'] ?? null;
                                $velo->storage = $velosData['storage'] ?? null;
                                $velo->fork = $velosData['fork'] ?? null;
                                $velo->gear = $velosData['gear'] ?? null;
                                $velo->more_details = $velosData['more_details'] ?? null;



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


                                    'meta_description' => $seo,

                                    'address' => $address,



                                    'startdate'  => $startdate,
                                    'enddate' => $enddate,


                                    'questiona'   => $questiona,
                                    'answera'     => $answera,

                                    'questionb'   => $questionb,
                                    'answerb'     => $answerb,

                                    'questionc'   => $questionc,
                                    'answerc'     => $answerc,


                                    'policiea'    => $policiea,
                                    'policieb'    => $policieb,
                                    'policiec'    => $policiec,
                                    'policied'    => $policied,
                                ]);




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
        $answerc     = $request->input('attributes.answerc');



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



           $listing->category         = $category;
            $listing->title            = $title;
            $listing->price            = $price;
            $listing->currency         = $currency;
            $listing->per              = $per;
            $listing->phone            = $phone;
            $listing->city             = $city;
            $listing->zip              = $zip;
            $listing->description      = $description;
            $listing->picture          = $imagePathssmall[0] ?? null;
            $listing->user_id          = $user->id;
            $listing->onlinestore_id   = $onlinestore_id;
            $listing->meta_description = $seo;
            $listing->address          = $address;
            $listing->startdate        = $startdate;
            $listing->enddate          = $enddate;

            // QA fields
            $listing->questiona   = $questiona;
            $listing->answera     = $answera;
            $listing->questionb   = $questionb;
            $listing->answerb     = $answerb;
            $listing->questionc   = $questionc;
            $listing->answerc     = $answerc;

            // Policy fields
            $listing->policiea    = $policiea;
            $listing->policieb    = $policieb;
            $listing->policiec    = $policiec;
            $listing->policied    = $policied;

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



                                $surf = $listable;




                                $surf->brand = $surfsData['brand'] ?? null;
                                $surf->type = $surfsData['type'] ?? null;
                                $surf->board_type = $surfsData['board_type'] ?? null;


                                $surf->board_size = $surfsData['board_size'] ?? null;
                                $surf->volume = $surfsData['volume'] ?? null;
                                $surf->fin_system = $surfsData['fin_system'] ?? null;
                                $surf->wetsuit = $surfsData['wetsuit'] ?? null;
                                $surf->accessories = $surfsData['accessories'] ?? null;
                                $surf->condition = $surfsData['condition'] ?? null;
                                $surf->includes = $surfsData['includes'] ?? null;
                                $surf->more_details = $surfsData['more_details'] ?? null;



                                $surf->save();






                break;









            case 'tours':


                                $toursData = $request->input('attributes.tours');

                                $tour = $listable;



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





                                $tour->type = $toursData['type'] ?? null;
                                $tour->duration = $toursData['duration'] ?? null;
                                $tour->pickup = $toursData['pickup'] ?? null;
                                $tour->max_persons = $toursData['max_persons'] ?? null;
                                $tour->includes = $toursData['includes'] ?? null;
                                $tour->not_included = $toursData['not_included'] ?? null;
                                $tour->bring = $toursData['bring'] ?? null;
                                $tour->accessibility = $toursData['accessibility'] ?? null;
                                $tour->language = $toursData['language'] ?? null;
                                $tour->cancellation = $toursData['cancellation'] ?? null;
                                $tour->insurance = $toursData['insurance'] ?? null;
                                $tour->more_details = $toursData['more_details'] ?? null;



                                $tour->save();





                break;







            case 'apartments':


                                $apartmentsData = $request->input('attributes.apartments');



                                $apartment = $listable;




                                $apartment->rooms = $apartmentsData['rooms'] ?? null;
                                $apartment->living_rooms = $apartmentsData['living_rooms'] ?? null;

                                $apartment->surface = $apartmentsData['surface'] ?? null;
                                $apartment->floors = $apartmentsData['floors'] ?? null;
                                $apartment->bedrooms = $apartmentsData['bedrooms'] ?? null;

                                $apartment->bathrooms = $apartmentsData['bathrooms'] ?? null;
                                $apartment->security_system = $apartmentsData['security_system'] ?? null;

                                $apartment->equipped_kitchen = $apartmentsData['equipped_kitchen'] ?? null;
                                $apartment->view = $apartmentsData['view'] ?? null;
                                $apartment->amenities = $apartmentsData['amenities'] ?? null;


                                $apartment->services = $apartmentsData['services'] ?? null;
                                $apartment->facilities = $apartmentsData['facilities'] ?? null;

                                $apartment->more_details = $apartmentsData['more_details'] ?? null;



                                $apartment->save();





                break;










            case 'riads':




                                $riadsData = $request->input('attributes.riads');


                                $riad = $listable;



                                $riad->rooms = $riadsData['rooms'] ?? null;


                                $riad->living_rooms = $riadsData['living_rooms'] ?? null;
                                $riad->floors = $riadsData['floors'] ?? null;
                                $riad->surface = $riadsData['surface'] ?? null;

                                $riad->bedrooms = $riadsData['bedrooms'] ?? null;
                                $riad->bathrooms = $riadsData['bathrooms'] ?? null;




                                $riad->security_system = $riadsData['security_system'] ?? null;
                                $riad->equipped_kitchen = $riadsData['equipped_kitchen'] ?? null;
                                $riad->view = $riadsData['view'] ?? null;

                                $riad->services = $riadsData['services'] ?? null;
                                $riad->amenities = $riadsData['amenities'] ?? null;





                                $riad->facilities = $riadsData['facilities'] ?? null;
                                $riad->more_details = $riadsData['more_details'] ?? null;




                                $riad->save();





                break;






            case 'villas':




                                $villasData = $request->input('attributes.villas');

                                $villa = $listable;




                                $villa->rooms = $villasData['rooms'] ?? null;

                                $villa->living_rooms = $villasData['living_rooms'] ?? null;


                                $villa->surface = $villasData['surface'] ?? null;
                                $villa->floors = $villasData['floors'] ?? null;
                                $villa->bedrooms = $villasData['bedrooms'] ?? null;
                                $villa->bathrooms = $villasData['bathrooms'] ?? null;

                                $villa->security_system = $villasData['security_system'] ?? null;

                                $villa->equipped_kitchen = $villasData['equipped_kitchen'] ?? null;


                                $villa->view = $villasData['view'] ?? null;
                                $villa->amenities = $villasData['amenities'] ?? null;
                                $villa->facilities = $villasData['facilities'] ?? null;
                                $villa->services = $villasData['services'] ?? null;
                                $villa->more_details = $villasData['more_details'] ?? null;




                                $villa->save();





                break;






            case 'activities':



                                $activitiesData = $request->input('attributes.activities');


                                $activity = $listable;


                                // Highlight fields
                                $activity->detaila = $detaila;
                                $activity->answerdetaila  = $answerdetaila;

                                $activity->detailb = $detailb;
                                $activity->answerdetailb  = $answerdetailb;

                                $activity->detailc = $detailc;
                                $activity->answerdetailc  = $answerdetailc;





                                $activity->type = $activitiesData['type'] ?? null;
                                $activity->duration = $activitiesData['duration'] ?? null;
                                $activity->includes = $activitiesData['includes'] ?? null;
                                $activity->not_included = $activitiesData['not_included'] ?? null;
                                $activity->accessibility = $activitiesData['accessibility'] ?? null;
                                $activity->age_requirement = $activitiesData['age_requirement'] ?? null;
                                $activity->language = $activitiesData['language'] ?? null;
                                $activity->cancellation = $activitiesData['cancellation'] ?? null;
                                $activity->equipment = $activitiesData['equipment'] ?? null;
                                $activity->monitor = $activitiesData['monitor'] ?? null;
                                $activity->insurance = $activitiesData['insurance'] ?? null;
                                $activity->more_details = $activitiesData['more_details'] ?? null;



                                $activity->save();




                break;







            case 'excursions':




                                $excursionsData = $request->input('attributes.excursions');




                                $excursion = $listable;


                                 // Highlight fields
                                $excursion->detaila = $detaila;
                                $excursion->answerdetaila  = $answerdetaila;

                                $excursion->detailb = $detailb;
                                $excursion->answerdetailb  = $answerdetailb;

                                $excursion->detailc = $detailc;
                                $excursion->answerdetailc  = $answerdetailc;



                                // Storing additional data from excursionsData




                                $excursion->type = $excursionsData['type'] ?? null;
                                $excursion->duration = $excursionsData['duration'] ?? null;
                                $excursion->pickup = $excursionsData['pickup'] ?? null;

                                $excursion->equipment = $excursionsData['equipment'] ?? null;

                                $excursion->insurance = $excursionsData['insurance'] ?? null;




                                $excursion->age_requirement = $excursionsData['age_requirement'] ?? null;
                                $excursion->accessibility = $excursionsData['accessibility'] ?? null;
                                $excursion->language = $excursionsData['language'] ?? null;

                                $excursion->cancellation = $excursionsData['cancellation'] ?? null;

                                $excursion->max_persons = $excursionsData['max_persons'] ?? null;



                                $excursion->includes = $excursionsData['includes'] ?? null;
                                $excursion->not_included = $excursionsData['not_included'] ?? null;

                                $excursion->more_details = $excursionsData['more_details'] ?? null;





                                $excursion->save();




                break;







            case 'services':



                                $servicesData = $request->input('attributes.services');


                                $service = $listable;




                                $service->type = $servicesData['type'] ?? null;
                                $service->experience = $servicesData['experience'] ?? null;
                                $service->education = $servicesData['education'] ?? null;
                                $service->package = $servicesData['package'] ?? null;

                                $service->delivery_time = $servicesData['delivery_time'] ?? null;
                                $service->certification = $servicesData['certification'] ?? null;
                                $service->languages = $servicesData['languages'] ?? null;

                                $service->availability = $servicesData['availability'] ?? null;
                                $service->more_details = $servicesData['more_details'] ?? null;



                                $service->save();




                break;





            case 'boats':




                                $boatsData = $request->input('attributes.boats');

                                $boat = $listable;



                                // Storing additional data from boatsData
                                $boat->brand = $boatsData['brand'] ?? null;
                                $boat->type = $boatsData['type'] ?? null;
                                $boat->capacity = $boatsData['capacity'] ?? null;
                                $boat->cabins = $boatsData['cabins'] ?? null;
                                $boat->bathrooms = $boatsData['bathrooms'] ?? null;
                                $boat->length = $boatsData['length'] ?? null;
                                $boat->cruising_time = $boatsData['cruising_time'] ?? null;
                                $boat->security = $boatsData['security'] ?? null;
                                $boat->kitchen_equipment = $boatsData['kitchen_equipment'] ?? null;


                                $boat->more_details = $boatsData['more_details'] ?? null;


                                $boat->save();




                break;






            case 'caravans':



                                $caravansData = $request->input('attributes.caravans');


                                $caravan = $listable;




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


                                $caravan->more_details = is_array($caravansData['more_details']) ? implode(', ', $caravansData['more_details']) : $caravansData['more_details'];



                                $caravan->save();




                break;





            case 'cars':



                                $carsData = $request->input('attributes.cars');




                                $car = $listable;



                                $car->brand = $carsData['brand'] ?? null;
                                $car->model = $carsData['model'] ?? null;
                                $car->year = $carsData['year'] ?? null;

                                $car->transmission = $carsData['transmission'] ?? null;

                                $car->seats = $carsData['seats'] ?? null;

                                $car->fuel = $carsData['fuel'] ?? null;

                                $car->insurance = $carsData['insurance'] ?? null;

                                $car->amenities = $carsData['amenities'] ?? null;

                                $car->more_details = $carsData['more_details'] ?? null;


                                $car->save();




                break;






            case 'motorcycles':




                                $motosData = $request->input('attributes.motos');




                                $moto = $listable;








                                $moto->brand = $motosData['brand'] ?? null;
                                $moto->model = $motosData['model'] ?? null;
                                $moto->type = $motosData['type'] ?? null;
                                $moto->transmission = $motosData['transmission'] ?? null;
                                $moto->autonomy = $motosData['autonomy'] ?? null;
                                $moto->fuel = $motosData['fuel'] ?? null;
                                $moto->clothing = $motosData['clothing'] ?? null;
                                $moto->insurance = $motosData['insurance'] ?? null;
                                $moto->more_details = $motosData['more_details'] ?? null; // Now handles direct string input flawlessly

                                // 2. NUMERIC DATA TYPE CASTING
                                // Cleanly casts strings into integers for your unsignedSmallInteger columns
                                $moto->year = isset($motosData['year']) && $motosData['year'] !== '' ? (int)$motosData['year'] : null;
                                $moto->speed = isset($motosData['speed']) && $motosData['speed'] !== '' ? (int)$motosData['speed'] : null;
                                $moto->engine = isset($motosData['engine']) && $motosData['engine'] !== '' ? (int)$motosData['engine'] : null;

                                // 3. BOOLEAN DATA FLAGGING
                                // Validates and stores the checkbox states securely as 0 or 1
                                $moto->includes_top_box = filter_var($motosData['includes_top_box'] ?? false, FILTER_VALIDATE_BOOLEAN);
                                $moto->has_surf_rack = filter_var($motosData['has_surf_rack'] ?? false, FILTER_VALIDATE_BOOLEAN);
                                $moto->requires_motorcycle_license = filter_var($motosData['requires_motorcycle_license'] ?? false, FILTER_VALIDATE_BOOLEAN);



                                $moto->save();





                break;





            case 'scooters':





                                $scootersData = $request->input('attributes.scooters');



                                $scooter = $listable;





                                $scooter->brand = $scootersData['brand'] ?? null;


                                $scooter->model = $scootersData['model'] ?? null;

                                $scooter->year = $scootersData['year'] ?? null;


                                $scooter->transmission = $scootersData['transmission'] ?? null;
                                $scooter->autonomy = $scootersData['autonomy'] ?? null;
                                $scooter->fuel = $scootersData['fuel'] ?? null;
                                $scooter->charging_time = $scootersData['charging_time'] ?? null;

                                $scooter->speed = $scootersData['speed'] ?? null;


                                $scooter->more_details = $scootersData['more_details'] ?? null;



                                $scooter->save();





                break;






            case 'airport-taxis':




                                $taxiaeroportsData = $request->input('attributes.taxiaeroports');



                                $taxiaeroport = $listable;



                                $taxiaeroport->brand = $taxiaeroportsData['brand'] ?? null;

                                $taxiaeroport->model = $taxiaeroportsData['model'] ?? null;
                                $taxiaeroport->type = $taxiaeroportsData['type'] ?? null;

                                $taxiaeroport->driver_name = $taxiaeroportsData['driver_name'] ?? null;

                                $taxiaeroport->driver_contact = $taxiaeroportsData['driver_contact'] ?? null;

                                $taxiaeroport->passengers = $taxiaeroportsData['passengers'] ?? null;
                                $taxiaeroport->luggage = $taxiaeroportsData['luggage'] ?? null;
                                $taxiaeroport->storage = $taxiaeroportsData['storage'] ?? null;

                                $taxiaeroport->language = $taxiaeroportsData['language'] ?? null;
                                $taxiaeroport->more_details = $taxiaeroportsData['more_details'] ?? null;








                                $taxiaeroport->save();




                break;





            case 'transportation':




                                $transportationsData = $request->input('attributes.transportations');



                                $transportation = $listable;




                                $transportation->brand = $transportationsData['brand'] ?? null;
                                $transportation->model = $transportationsData['model'] ?? null;
                                $transportation->year = $transportationsData['year'] ?? null;
                                $transportation->type = $transportationsData['type'] ?? null;


                                $transportation->passengers = $transportationsData['passengers'] ?? null;
                                $transportation->luggage = $transportationsData['luggage'] ?? null;
                                $transportation->duration = $transportationsData['duration'] ?? null;
                                $transportation->driver_name = $transportationsData['driver_name'] ?? null;

                                $transportation->driver_contact = $transportationsData['driver_contact'] ?? null;
                                $transportation->language = $transportationsData['language'] ?? null;
                                $transportation->amenities = $transportationsData['amenities'] ?? null;
                                $transportation->more_details = $transportationsData['more_details'] ?? null;




                                $transportation->save();




                break;







            case 'bicycles':




                                $velosData = $request->input('attributes.velos');

                                $velo = $listable;




                                $velo->brand = $velosData['brand'] ?? null;
                                $velo->type = $velosData['type'] ?? null;
                                $velo->propulsion = $velosData['propulsion'] ?? null;
                                $velo->autonomy = $velosData['autonomy'] ?? null;
                                $velo->battery_capacity = $velosData['battery_capacity'] ?? null;

                                $velo->seatpost = $velosData['seatpost'] ?? null;
                                $velo->storage = $velosData['storage'] ?? null;
                                $velo->fork = $velosData['fork'] ?? null;
                                $velo->gear = $velosData['gear'] ?? null;
                                $velo->more_details = $velosData['more_details'] ?? null;


                                $velo->save();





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
        // 1. Find the centralized listing record
        $listing = Listing::with('listingsimg')->find($id);

        if (!$listing) {
            return response()->json(['message' => 'Listing not found'], 404);
        }

        // 2. Loop through and delete physical files from DigitalOcean Spaces using the new relation name
        $images = $listing->listingsimg;
        if ($images && $images->isNotEmpty()) {
            foreach ($images as $image) {
                if ($image->picture) {
                    Storage::disk('spaces')->delete('storage/listinglarge/' . $image->picture);
                }
                if ($image->picturesmall) {
                    Storage::disk('spaces')->delete('storage/listingsmall/' . $image->picturesmall);
                }
                if (isset($image->picturesxlarge) && $image->picturesxlarge) {
                    Storage::disk('spaces')->delete('storage/listingxlarge/' . $image->picturesxlarge);
                }
            }

            // 3. Purge image rows from your polymorphic/global media table
            $listing->listingsimg()->delete();
        }

        // 4. Delete related system data if applicable (e.g., reservations, reviews)
        // If your database uses onDelete('cascade') migrations for these relationships, you can skip this step.
        if (method_exists($listing, 'reservation')) {
            $listing->reservation()->delete();
        }
        if (method_exists($listing, 'review')) {
            $listing->review()->delete();
        }

        // 5. Delete the main listing row itself
        $listing->delete();

        return response()->json(['message' => 'Listing deleted successfully'], 200);
    }





}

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


use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;



use App\Models\Listing;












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






class EditListingController extends Controller
{



    protected $listing;
    protected $category;
    protected $listingcategory;





    public function getListing(Request $request, $id)
    {



        $this->listing = Listing::with(['listable', 'listingsimg'])->where('id', $id)->first();

        if (!$this->listing) {
            return response()->json(['error' => 'Listing not found'], 404);
        }


        $this->category = $this->listing->category;

        $this->listingcategory = $this->listing->listable;





        switch ($this->category) {



            case 'surf':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,


                                            'surfs' => [
                                                'brand' => $this->listingcategory->brand,
                                                'type' => $this->listingcategory->type,
                                                'board_type' => $this->listingcategory->board_type,
                                                'board_size' => $this->listingcategory->board_size,
                                                'volume' => $this->listingcategory->volume,
                                                'fin_system' => $this->listingcategory->fin_system,

                                                'wetsuit' => $this->listingcategory->wetsuit,
                                                'accessories' => $this->listingcategory->accessories,
                                                'condition' => $this->listingcategory->condition,
                                                'includes' => $this->listingcategory->includes,
                                                'more_details' => $this->listingcategory->more_details,

                                            ],



                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'zip' => $this->listing->zip,

                                            'category' => $this->category,


                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);




                break;














            case 'tours':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,




                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,


                                            'tours' => [
                                                'type' => $this->listingcategory->type,
                                                'duration' => $this->listingcategory->duration,
                                                'pickup' => $this->listingcategory->pickup,
                                                'max_persons' => $this->listingcategory->max_persons,
                                                'includes' => $this->listingcategory->includes,
                                                'not_included' => $this->listingcategory->not_included,
                                                'bring' => $this->listingcategory->bring,
                                                'accessibility' => $this->listingcategory->accessibility,
                                                'language' => $this->listingcategory->language,
                                                'cancellation' => $this->listingcategory->cancellation,
                                                'insurance' => $this->listingcategory->insurance,


                                                'day1title'       => $this->listingcategory->detaila,
                                                'day1desc' => $this->listingcategory->answerdetaila,

                                                'day2title'       => $this->listingcategory->detailb,
                                                'day2desc' => $this->listingcategory->answerdetailb,

                                                'day3title'       => $this->listingcategory->detailc,
                                                'day3desc' => $this->listingcategory->answerdetailc,

                                                'day4title'        => $this->listingcategory->detaild,
                                                'day4desc'  => $this->listingcategory->answerdetaild,

                                                'day5title'      => $this->listingcategory->detaile,
                                                'day5desc' => $this->listingcategory->answerdetaile,

                                                'day6title'   => $this->listingcategory->detailf,
                                                'day6desc'=> $this->listingcategory->answerdetailf,

                                                'day7title' => $this->listingcategory->detailg,
                                                'day7desc' => $this->listingcategory->answerdetailg,



                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),

                                        ],
                                    ],
                                ]);





                break;









            case 'apartments':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,

                                            'apartments' => [

                                                'rooms' => $this->listingcategory->rooms,

                                                'living_rooms' => $this->listingcategory->living_rooms,

                                                'surface' => $this->listingcategory->surface,
                                                'floors' => $this->listingcategory->floors,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'security_system' => $this->listingcategory->security_system,
                                                'equipped_kitchen' => $this->listingcategory->equipped_kitchen,
                                                'view' => $this->listingcategory->view,
                                                'amenities' => $this->listingcategory->amenities,
                                                'services' => $this->listingcategory->services,
                                                'facilities' => $this->listingcategory->facilities,

                                                'more_details' => $this->listingcategory->more_details,
                                            ],


                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),

                                        ],
                                    ],
                                ]);





                break;








            case 'riads':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'riads' => [
                                                'rooms' => $this->listingcategory->rooms,



                                                'living_rooms' => $this->listingcategory->living_rooms,
                                                'surface' => $this->listingcategory->surface,
                                                'floors' => $this->listingcategory->floors,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,


                                                'security_system' => $this->listingcategory->security_system,
                                                'equipped_kitchen' => $this->listingcategory->equipped_kitchen,
                                                'view' => $this->listingcategory->view,
                                                'services' => $this->listingcategory->services,
                                                'amenities' => $this->listingcategory->amenities,
                                                'facilities' => $this->listingcategory->facilities,
                                                'more_details' => $this->listingcategory->more_details,
                                            ],


                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;





            case 'villas':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,

                                            'villas' => [
                                                'rooms' => $this->listingcategory->rooms,
                                                'living_rooms' => $this->listingcategory->living_rooms,

                                                'surface' => $this->listingcategory->surface,
                                                'floors' => $this->listingcategory->floors,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'security_system' => $this->listingcategory->security_system,
                                                'equipped_kitchen' => $this->listingcategory->equipped_kitchen,
                                                'view' => $this->listingcategory->view,
                                                'amenities' => $this->listingcategory->amenities,
                                                'facilities' => $this->listingcategory->facilities,
                                                'services' => $this->listingcategory->services,

                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,




                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;






            case 'activities':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,



                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,


                                            'activities' => [


                                                'type' => $this->listingcategory->type,
                                                'duration' => $this->listingcategory->duration,
                                                'includes' => $this->listingcategory->includes,
                                                'not_included' => $this->listingcategory->not_included,
                                                'accessibility' => $this->listingcategory->accessibility,
                                                'age_requirement' => $this->listingcategory->age_requirement,
                                                'language' => $this->listingcategory->language,
                                                'cancellation' => $this->listingcategory->cancellation,

                                                'equipment' => $this->listingcategory->equipment,
                                                'monitor' => $this->listingcategory->monitor,
                                                'insurance' => $this->listingcategory->insurance,



                                                 // Highlight fields
                                                'detaila'       => $this->listingcategory->detaila,
                                                'answerdetaila' => $this->listingcategory->answerdetaila,

                                                'detailb'       => $this->listingcategory->detailb,
                                                'answerdetailb' => $this->listingcategory->answerdetailb,

                                                'detailc'       => $this->listingcategory->detailc,
                                                'answerdetailc' => $this->listingcategory->answerdetailc,



                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;









            case 'excursions':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,




                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'excursions' => [
                                                'type' => $this->listingcategory->type,
                                                'duration' => $this->listingcategory->duration,
                                                'pickup' => $this->listingcategory->pickup,
                                                'equipment' => $this->listingcategory->equipment,
                                                'insurance' => $this->listingcategory->insurance,
                                                'age_requirement' => $this->listingcategory->age_requirement,
                                                'accessibility' => $this->listingcategory->accessibility,
                                                'language' => $this->listingcategory->language,


                                                'cancellation' => $this->listingcategory->cancellation,
                                                'max_persons' => $this->listingcategory->max_persons,
                                                'includes' => $this->listingcategory->includes,
                                                'not_included' => $this->listingcategory->not_included,
                                                'more_details' => $this->listingcategory->more_details,


                                                'detaila'       => $this->listingcategory->detaila,
                                                'answerdetaila' => $this->listingcategory->answerdetaila,

                                                'detailb'       => $this->listingcategory->detailb,
                                                'answerdetailb' => $this->listingcategory->answerdetailb,

                                                'detailc'       => $this->listingcategory->detailc,
                                                'answerdetailc' => $this->listingcategory->answerdetailc,



                                            ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,




                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);




                break;








            case 'services':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'services' => [
                                                'type' => $this->listingcategory->type,
                                                'experience' => $this->listingcategory->experience,
                                                'education' => $this->listingcategory->education,

                                                'package' => $this->listingcategory->package,
                                                'delivery_time' => $this->listingcategory->delivery_time,
                                                'certification' => $this->listingcategory->certification,

                                                'language' => $this->listingcategory->language,
                                                'availability' => $this->listingcategory->availability,
                                                'more_details' => $this->listingcategory->more_details,


                                            ],


                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,




                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;






            case 'boats':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'boats' => [
                                                'brand' => $this->listingcategory->brand,
                                                'type' => $this->listingcategory->type,
                                                'capacity' => $this->listingcategory->capacity,
                                                'cabins' => $this->listingcategory->cabins,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'length' => $this->listingcategory->length,
                                                'cruising_time' => $this->listingcategory->cruising_time,
                                                'security' => $this->listingcategory->security,
                                                'kitchen_equipment' => $this->listingcategory->kitchen_equipment,
                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);




                break;







            case 'caravans':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'caravans' => [
                                                'brand' => $this->listingcategory->brand,


                                                'model' => $this->listingcategory->model,
                                                'transmission' => $this->listingcategory->transmission,
                                                'fuel' => $this->listingcategory->fuel,
                                                'kitchen_equipment' => $this->listingcategory->kitchen_equipment,


                                                'seats' => $this->listingcategory->seats,
                                                'beds' => $this->listingcategory->beds,
                                                'minimum_age' => $this->listingcategory->minimum_age,
                                                'accessories' => $this->listingcategory->accessories,
                                                'furniture' => $this->listingcategory->furniture,
                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,




                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);




                break;





            case 'cars':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'cars' => [

                                                'brand' => $this->listingcategory->brand,



                                                'model' => $this->listingcategory->model,

                                                'year' => $this->listingcategory->year,

                                                'amenities' => $this->listingcategory->amenities,

                                                'insurance' => $this->listingcategory->insurance,

                                                'transmission' => $this->listingcategory->transmission,

                                                'fuel' => $this->listingcategory->fuel,

                                                'seats' => $this->listingcategory->seats,

                                                'more_details' => $this->listingcategory->more_details,
                                            ],


                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;






            case 'motorcycles':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'motos' => [
                                                    'brand'                       => $this->listingcategory->brand,
                                                    'model'                       => $this->listingcategory->model,
                                                    'year'                        => $this->listingcategory->year,
                                                    'type'                        => $this->listingcategory->type,
                                                    'transmission'                => $this->listingcategory->transmission,
                                                    'autonomy'                    => $this->listingcategory->autonomy,
                                                    'fuel'                        => $this->listingcategory->fuel,
                                                    'speed'                       => $this->listingcategory->speed,
                                                    'clothing'                    => $this->listingcategory->clothing,
                                                    'engine'                      => $this->listingcategory->engine,
                                                    'insurance'                   => $this->listingcategory->insurance,
                                                    'includes_top_box'            => $this->listingcategory->includes_top_box,
                                                    'has_surf_rack'               => $this->listingcategory->has_surf_rack,
                                                    'requires_motorcycle_license' => $this->listingcategory->requires_motorcycle_license,
                                                    'more_details'                => $this->listingcategory->more_details,

                                                ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;





            case 'scooters':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,

                                            'scooters' => [


                                                'brand' => $this->listingcategory->brand,

                                                'model' => $this->listingcategory->model,

                                                'year' => $this->listingcategory->year,

                                                'transmission' => $this->listingcategory->transmission,
                                                'autonomy' => $this->listingcategory->autonomy,
                                                'charging_time' => $this->listingcategory->charging_time,


                                                'fuel' => $this->listingcategory->fuel,
                                                'speed' => $this->listingcategory->speed,


                                                'more_details' => $this->listingcategory->more_details,
                                            ],


                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;






            case 'airport-taxis':





                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'taxiaeroports' => [

                                                'brand' => $this->listingcategory->brand,
                                                'model' => $this->listingcategory->model,

                                                'driver_name' => $this->listingcategory->driver_name,
                                                'driver_contact' => $this->listingcategory->driver_contact,
                                                'type' => $this->listingcategory->type,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'storage' => $this->listingcategory->storage,
                                                'language' => $this->listingcategory->language,
                                                'more_details' => $this->listingcategory->more_details,
                                            ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;





            case 'transportation':





                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'transportations' => [

                                                'brand' => $this->listingcategory->brand,
                                                'model' => $this->listingcategory->model,
                                                'year' => $this->listingcategory->year,
                                                'type' => $this->listingcategory->type,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'duration' => $this->listingcategory->duration,
                                                'driver_name' => $this->listingcategory->driver_name,
                                                'driver_contact' => $this->listingcategory->driver_contact,
                                                'language' => $this->listingcategory->language,
                                                'amenities' => $this->listingcategory->amenities,
                                                'more_details' => $this->listingcategory->more_details,

                                            ],


                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;







            case 'bicycles':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
                                            'picture' => $this->listing->picture,
                                            'description' => $this->listing->description,
                                            'startdate' => $this->listing->startdate,
                                            'enddate' => $this->listing->enddate,
                                            'address' => $this->listing->address,
                                            'city' => $this->listing->city,
                                            'phone' => $this->listing->phone,
                                            'currency' => $this->listing->currency,
                                            'per' => $this->listing->per,


                                                            // QA fields
                                            'questiona' => $this->listing->questiona,
                                            'answera'   => $this->listing->answera,

                                            'questionb' => $this->listing->questionb,
                                            'answerb'   => $this->listing->answerb,

                                            'questionc' => $this->listing->questionc,
                                            'answerc'   => $this->listing->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listing->policiea,
                                            'policieb'  => $this->listing->policieb,
                                            'policiec'  => $this->listing->policiec,
                                            'policied'  => $this->listing->policied,


                                            'status' => $this->listing->status,
                                            'country' => $this->listing->country,
                                            'id' => $this->listing->id,
                                            'url' => $this->listing->url,
                                            'created_at' => $this->listing->created_at,


                                            'velos' => [
                                                'brand' => $this->listingcategory->brand,
                                                'type' => $this->listingcategory->type,
                                                'propulsion' => $this->listingcategory->propulsion,
                                                'autonomy' => $this->listingcategory->autonomy,



                                                'battery_capacity' => $this->listingcategory->battery_capacity,
                                                'seatpost' => $this->listingcategory->seatpost,
                                                'storage' => $this->listingcategory->storage,
                                                'fork' => $this->listingcategory->fork,
                                                'gear' => $this->listingcategory->gear,
                                                'more_details' => $this->listingcategory->more_details,

                                            ],



                                            'zip' => $this->listing->zip,
                                            'category' => $this->category,



                                            'images' => $this->listing->listingsimg->map(function ($image) {
                                                return $image->picture;
                                            }),


                                        ],
                                    ],
                                ]);





                break;






            default:
                // Default code
                break;
        }



    }








}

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
                                                'surfCategory' => $this->listingcategory->surf_category,
                                                'surfTypes' => $this->listingcategory->board_types,
                                                'surfingSize' => $this->listingcategory->board_size,
                                                'surfWetsuits' => $this->listingcategory->wetsuits,
                                                'surfOther' => $this->listingcategory->surf_other,
                                                'moreDetails' => $this->listingcategory->more_details,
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








            case 'cameras':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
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

                                            'cameras' => [
                                                'photoSize' => $this->listingcategory->photo_size,
                                                'sensorSize' => $this->listingcategory->sensor_size,
                                                'imageStabilization' => $this->listingcategory->image_stabilization,
                                                'shutterSpeed' => $this->listingcategory->shutter_speed,
                                                'exposureControl' => $this->listingcategory->exposure_control,
                                                'imageResolution' => $this->listingcategory->image_resolution,
                                                'condition' => $this->listingcategory->condition,
                                                'connectivity' => $this->listingcategory->connectivity,
                                                'memory' => $this->listingcategory->memory,
                                                'lens' => $this->listingcategory->lens,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'departure' => $this->listingcategory->pickup,
                                                'cancellation' => $this->listingcategory->cancellation,
                                                'includes' => $this->listingcategory->not_included,
                                                'language' => $this->listingcategory->language,
                                                'bring' => $this->listingcategory->bring,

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



                                                'moreDetails' => $this->listingcategory->more_details,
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

                                                'surface' => $this->listingcategory->surface,

                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'securitySystem' => $this->listingcategory->security_system,
                                                'kitchen' => $this->listingcategory->equipped_kitchen,
                                                'services' => $this->listingcategory->services,
                                                'facilities' => $this->listingcategory->facilities,
                                                'amenities' => $this->listingcategory->amenities,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'securitySystem' => $this->listingcategory->security_system,



                                                'kitchen' => $this->listingcategory->equipped_kitchen,
                                                'services' => $this->listingcategory->services,
                                                'facilities' => $this->listingcategory->facilities,
                                                'amenities' => $this->listingcategory->amenities,
                                                'view' => $this->listingcategory->view,


                                                'rooms' => $this->listingcategory->rooms,
                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'surface' => $this->listingcategory->surface,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'surface' => $this->listingcategory->surface,

                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'view' => $this->listingcategory->view,
                                                'securitySystem' => $this->listingcategory->security_system,
                                                'facilities' => $this->listingcategory->facilities,
                                                'amenities' => $this->listingcategory->amenities,
                                                'services' => $this->listingcategory->services,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'equipment' => $this->listingcategory->equipment,
                                                'ageRequirement' => $this->listingcategory->age_requirement,
                                                'duration' => $this->listingcategory->duration,
                                                'language' => $this->listingcategory->language,
                                                'cancellation' => $this->listingcategory->cancellation,
                                                'safetyEquipment' => $this->listingcategory->safety_equipment,
                                                'monitor' => $this->listingcategory->monitor,

                                                 // Highlight fields
                                                'detaila'       => $this->listingcategory->detaila,
                                                'answerdetaila' => $this->listingcategory->answerdetaila,

                                                'detailb'       => $this->listingcategory->detailb,
                                                'answerdetailb' => $this->listingcategory->answerdetailb,

                                                'detailc'       => $this->listingcategory->detailc,
                                                'answerdetailc' => $this->listingcategory->answerdetailc,



                                                'moreDetails' => $this->listingcategory->more_details,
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








            case 'electrical-tools':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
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


                                            'electricaltools' => [
                                                'toolType' => $this->listingcategory->tool_type,
                                                'condition' => $this->listingcategory->condition,
                                                'voltage' => $this->listingcategory->voltage,
                                                'amperage' => $this->listingcategory->amperage,
                                                'cordLength' => $this->listingcategory->cord_length,
                                                'batteryLife' => $this->listingcategory->battery_life,
                                                'display' => $this->listingcategory->display,
                                                'frequency' => $this->listingcategory->frequency,
                                                'temperature' => $this->listingcategory->temperature,
                                                'voltageSensingRanges' => $this->listingcategory->voltage_sensing_ranges,
                                                'detector' => $this->listingcategory->detector,
                                                'operatingAltitude' => $this->listingcategory->operating_altitude,
                                                'compatible' => $this->listingcategory->compatible,
                                                'bindingAngle' => $this->listingcategory->bending_angle,
                                                'accessories' => $this->listingcategory->accessories,
                                                'style' => $this->listingcategory->style,
                                                'moreDetails' => $this->listingcategory->more_details,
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






            case 'excursions':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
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
                                                'excursionType' => $this->listingcategory->type,
                                                'duration' => $this->listingcategory->duration,
                                                'meetingPoint' => $this->listingcategory->pickup,
                                                'includes' => $this->listingcategory->includes,
                                                'notIncluded' => $this->listingcategory->not_included,
                                                'groupSize' => $this->listingcategory->max_persons,
                                                'languages' => $this->listingcategory->language,
                                                'accessibility' => $this->listingcategory->accessibility,

                                                'detaila'       => $this->listingcategory->detaila,
                                                'answerdetaila' => $this->listingcategory->answerdetaila,

                                                'detailb'       => $this->listingcategory->detailb,
                                                'answerdetailb' => $this->listingcategory->answerdetailb,

                                                'detailc'       => $this->listingcategory->detailc,
                                                'answerdetailc' => $this->listingcategory->answerdetailc,



                                                'moreDetails' => $this->listingcategory->more_details,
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






            case 'mechanical-tools':




                                return response()->json([
                                    'data' => [
                                        'type' => $this->category,
                                        'id' => $this->listing->id,
                                        'attributes' => [
                                            'title' => $this->listing->title,
                                            'seo' => $this->listing->meta_description,
                                            'price' => $this->listing->price,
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


                                            'mechanicaltools' => [
                                                'toolType' => $this->listingcategory->tool_type,
                                                'condition' => $this->listingcategory->condition,
                                                'powerSource' => $this->listingcategory->power_source,
                                                'voltage' => $this->listingcategory->voltage,
                                                'batteryLife' => $this->listingcategory->battery_life,
                                                'bladeDiameter' => $this->listingcategory->blade_diameter,
                                                'material' => $this->listingcategory->material,
                                                'style' => $this->listingcategory->style,
                                                'cuttingWidth' => $this->listingcategory->cutting_width,
                                                'carburetorType' => $this->listingcategory->carburetor_type,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'languages' => $this->listingcategory->languages,
                                                'experience' => $this->listingcategory->experience,
                                                'type' => $this->listingcategory->type,

                                                'education' => $this->listingcategory->education,
                                                'deliveryTime' => $this->listingcategory->delivery_time,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'boatType' => $this->listingcategory->boat_type,
                                                'cruiseCapacity' => $this->listingcategory->capacity,
                                                'numberOfCabins' => $this->listingcategory->cabins,
                                                'berthsInCabin' => $this->listingcategory->berths_in_cabin,
                                                'dailyCruisingTime' => $this->listingcategory->cruising_time,
                                                'length' => $this->listingcategory->length,
                                                'security' => $this->listingcategory->security,
                                                'navigation' => $this->listingcategory->navigation,
                                                'kitchenEquipment' => $this->listingcategory->kitchen_equipment,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'gearbox' => $this->listingcategory->gearbox,


                                                'model' => $this->listingcategory->model,
                                                'sleepingSpaces' => $this->listingcategory->bedlinen,
                                                'pets' => $this->listingcategory->minimum_age,
                                                'insurance' => $this->listingcategory->year,


                                                'fuelType' => $this->listingcategory->fuel_type,
                                                'kitchenEquipment' => $this->listingcategory->kitchen_equipment,
                                                'toilet' => $this->listingcategory->toilet,
                                                'furniture' => $this->listingcategory->furniture,
                                                'accessories' => $this->listingcategory->accessories,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'transmission' => $this->listingcategory->transmission,

                                                'model' => $this->listingcategory->model,
                                                'insurance' => $this->listingcategory->year,

                                                'fuelType' => $this->listingcategory->fuel_type,
                                                'numberOfDoors' => $this->listingcategory->number_of_doors,
                                                'condition' => $this->listingcategory->condition,
                                                'seats' => $this->listingcategory->seats,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                    'condition' => $this->listingcategory->condition,
                                                    'brand' => $this->listingcategory->brand_name,
                                                    'motoTypes' => $this->listingcategory->children_price,

                                                    'gearbox' => $this->listingcategory->gearbox,
                                                    'insurance' => $this->listingcategory->insurance,
                                                    'power' => $this->listingcategory->power,
                                                    'speed' => $this->listingcategory->speed,
                                                    'toolkit' => $this->listingcategory->toolkit,
                                                    'intercom' => $this->listingcategory->intercom,
                                                    'moreDetails' => $this->listingcategory->more_details,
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
                                                'condition' => $this->listingcategory->condition,

                                                'model' => $this->listingcategory->model,
                                                'power' => $this->listingcategory->weight_capacity,
                                                'speed' => $this->listingcategory->maximum_speed,


                                                'moreDetails' => $this->listingcategory->more_details,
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

                                                'model' => $this->listingcategory->model,
                                                'driverName' => $this->listingcategory->brand_name,
                                                'vehicleNumber' => $this->listingcategory->year,
                                                'driverContact' => $this->listingcategory->detailc,
                                                'taxiType' => $this->listingcategory->answerdetailc,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'storage' => $this->listingcategory->storage,
                                                'moreDetails' => $this->listingcategory->more_details,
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

                                                'model' => $this->listingcategory->model,
                                                'driverName' => $this->listingcategory->food_allowed,
                                                'vehicleNumber' => $this->listingcategory->year,
                                                'type' => $this->listingcategory->type,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'condition' => $this->listingcategory->condition,
                                                'duration' => $this->listingcategory->duration,
                                                'gearbox' => $this->listingcategory->gearbox,
                                                'moreDetails' => $this->listingcategory->more_details,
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
                                                'bikeType' => $this->listingcategory->bike_type,
                                                'seatpost' => $this->listingcategory->seatpost,
                                                'condition' => $this->listingcategory->condition,
                                                'storage' => $this->listingcategory->storage,



                                                'fork' => $this->listingcategory->fork,
                                                'gear' => $this->listingcategory->gear,
                                                'moreDetails' => $this->listingcategory->more_details,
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

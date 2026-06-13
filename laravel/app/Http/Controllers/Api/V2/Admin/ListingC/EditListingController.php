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


use App\Models\Job  ;
use App\Models\Jobsimg  ;

use App\Models\Billiard;
use App\Models\Boxing;
use App\Models\Diving  ;
use App\Models\Football  ;
use App\Models\Golf  ;
use App\Models\Hunting  ;
use App\Models\Musculation  ;
use App\Models\Surf  ;
use App\Models\Tennis  ;



use App\Models\Audio  ;
use App\Models\Camera  ;
use App\Models\Charger  ;
use App\Models\Drone  ;
use App\Models\Gaming  ;
use App\Models\Laptop  ;
use App\Models\Lighting  ;
use App\Models\Printer  ;
use App\Models\Router  ;
use App\Models\Tablette  ;


use App\Models\Eclairage  ;
use App\Models\Mobilier  ;
use App\Models\Photographie  ;
use App\Models\Sonorisation  ;
use App\Models\Tente  ;


use App\Models\Clothes  ;
use App\Models\Jewelry  ;


use App\Models\Apartment  ;
use App\Models\Bureaux  ;
use App\Models\Magasin  ;
use App\Models\Maison  ;
use App\Models\Riad  ;
use App\Models\Terrain  ;
use App\Models\Villa  ;


use App\Models\Activity  ;
use App\Models\Livre  ;
use App\Models\Musical  ;


use App\Models\Furniture  ;
use App\Models\Houseappliance  ;


use App\Models\Electricaltool  ;
use App\Models\Ladder  ;
use App\Models\Mechanicaltool  ;
use App\Models\Powertool  ;
use App\Models\Pressurewasher  ;



use App\Models\Service  ;



use App\Models\Boat  ;
use App\Models\Camion  ;
use App\Models\Caravan  ;
use App\Models\Car  ;
use App\Models\Engin  ;
use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;




use App\Models\Billiardsimg;
use App\Models\Boxingsimg;
use App\Models\Divingsimg;
use App\Models\Footballsimg;
use App\Models\Golfsimg;
use App\Models\Huntingsimg;
use App\Models\Musculationsimg;
use App\Models\Surfsimg;
use App\Models\Tennisimg;

use App\Models\Audiosimg;
use App\Models\Camerasimg;
use App\Models\Chargersimg;
use App\Models\Dronesimg;
use App\Models\Gamingsimg;
use App\Models\Laptopsimg;
use App\Models\Lightingsimg;
use App\Models\Printersimg;
use App\Models\Routersimg;
use App\Models\Tablettesimg;

use App\Models\Eclairagesimg;
use App\Models\Mobiliersimg;
use App\Models\Photographiesimg;
use App\Models\Sonorisationsimg;
use App\Models\Tentesimg;

use App\Models\Clothesimg;
use App\Models\Jewelrysimg;

use App\Models\Apartmentsimg;
use App\Models\Bureauxsimg;
use App\Models\Magasinsimg;
use App\Models\Maisonsimg;
use App\Models\Riadsimg;
use App\Models\Terrainsimg;
use App\Models\Villasimg;

use App\Models\Activitiesimg;
use App\Models\Livresimg;
use App\Models\Musicalsimg;

use App\Models\Furnituresimg;
use App\Models\Houseappliancesimg;

use App\Models\Electricaltoolsimg;
use App\Models\Laddersimg;
use App\Models\Mechanicaltoolsimg;
use App\Models\Powertoolsimg;
use App\Models\Pressurewashersimg;

use App\Models\Servicesimg;

use App\Models\Boatsimg;
use App\Models\Camionsimg;
use App\Models\Caravansimg;
use App\Models\Carsimg;
use App\Models\Enginsimg;
use App\Models\Motosimg;
use App\Models\Scootersimg;
use App\Models\Taxiaeroportsimg;
use App\Models\Transportationsimg;
use App\Models\Velosimg;







class EditListingController extends Controller
{



    protected $listing;
    protected $category;
    protected $listingcategory;





    public function getListing(Request $request, $id)
    {
        $this->listing = Listing::where('id', $id)->first();
        $this->category = $this->listing->category;
        $url = $this->listing->url;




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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,

                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,


                                            'surfs' => [
                                                'surfCategory' => $this->listingcategory->surf_category,
                                                'surfTypes' => $this->listingcategory->board_types,
                                                'surfingSize' => $this->listingcategory->board_size,
                                                'surfWetsuits' => explode(', ', $this->listingcategory->wetsuits),
                                                'surfOther' => explode(', ', $this->listingcategory->surf_other),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Surfsimg::where('surf_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,

                                            'cameras' => [
                                                'photoSize' => $this->listingcategory->photo_size,
                                                'sensorSize' => $this->listingcategory->sensor_size,
                                                'imageStabilization' => $this->listingcategory->image_stabilization,
                                                'shutterSpeed' => $this->listingcategory->shutter_speed,
                                                'exposureControl' => $this->listingcategory->exposure_control,
                                                'imageResolution' => $this->listingcategory->image_resolution,
                                                'condition' => $this->listingcategory->condition,
                                                'connectivity' => explode(', ', $this->listingcategory->connectivity),
                                                'memory' => $this->listingcategory->memory,
                                                'lens' => $this->listingcategory->lens,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Camerasimg::where('camera_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
                                        ],
                                    ],
                                ]);




                break;











            case 'tours':



                                $this->listingcategory = Photographie::where('url', $url)->first();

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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            // Itinerary fields
                                            'day1title'       => $this->listingcategory->detaila,
                                            'day1desc' => $this->listingcategory->answerdetaila,

                                            'day2title'       => $this->listingcategory->detailb,
                                            'day2desc' => $this->listingcategory->answerdetailb,

                                            'day3title'       => $this->listingcategory->detailc,
                                            'day3desc' => $this->listingcategory->answerdetailc,

                                            'day4title'        => $this->listingcategory->lenses,
                                            'day4desc'  => $this->listingcategory->bag,

                                            'day5title'      => $this->listingcategory->backdrop,
                                            'day5desc' => $this->listingcategory->softbox,

                                            'day6title'   => $this->listingcategory->memory_card,
                                            'day6desc'=> $this->listingcategory->burst_shooting,

                                            'day7title' => $this->listingcategory->wifi_connectivity,
                                            'day7desc' => $this->listingcategory->flashes,



                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,


                                            'tours' => [
                                                'type' => $this->listingcategory->brand_name,
                                                'duration' => $this->listingcategory->size,
                                                'departure' => $this->listingcategory->battery,
                                                'cancellation' => $this->listingcategory->lcd,
                                                'includes' => explode(', ', $this->listingcategory->camera),
                                                'language' => explode(', ', $this->listingcategory->sensor),
                                                'bring' => explode(', ', $this->listingcategory->angle),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Photographiesimg::where('photographie_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,

                                            'apartments' => [

                                                'rooms' => $this->listingcategory->rooms,

                                                'surface' => $this->listingcategory->surface,

                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'securitySystem' => explode(', ', $this->listingcategory->security_system),
                                                'kitchen' => explode(', ', $this->listingcategory->equipped_kitchen),
                                                'service' => explode(', ', $this->listingcategory->service),
                                                'facilities' => explode(', ', $this->listingcategory->facilities),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Apartmentsimg::where('apartment_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'riads' => [
                                                'entire_home' => $this->listingcategory->entire_home,
                                                'doorkeeper' => $this->listingcategory->doorkeeper,
                                                'securitySystem' => explode(', ', $this->listingcategory->security_system),
                                                'equipped_kitchen' => $this->listingcategory->equipped_kitchen,
                                                'wifi' => $this->listingcategory->wifi,
                                                'tv' => $this->listingcategory->tv,
                                                'heating' => $this->listingcategory->heating,
                                                'furniture' => $this->listingcategory->furniture,
                                                'air_conditioner' => $this->listingcategory->air_conditioner,
                                                'washing_machine' => $this->listingcategory->washing_machine,
                                                'pool' => $this->listingcategory->pool,
                                                'rooms' => $this->listingcategory->rooms,
                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'surface' => $this->listingcategory->surface,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'garden' => $this->listingcategory->garden,
                                                'terrace' => $this->listingcategory->terrace,
                                                'housekeeping' => $this->listingcategory->housekeeping,
                                                'dishwasher' => $this->listingcategory->dishwasher,
                                                'barbecue' => $this->listingcategory->barbecue,
                                                'refrigerator' => $this->listingcategory->refrigerator,
                                                'microwave' => $this->listingcategory->microwave,
                                                'private_entrance' => $this->listingcategory->private_entrance,
                                                'hammam' => $this->listingcategory->hammam,
                                                'jacuzzi' => $this->listingcategory->jacuzzi,
                                                'gym' => $this->listingcategory->gym,
                                                'restaurant' => $this->listingcategory->restaurant,
                                                'spa' => $this->listingcategory->spa,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Riadsimg::where('riad_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,

                                            'villas' => [
                                                'rooms' => $this->listingcategory->rooms,
                                                'surface' => $this->listingcategory->surface,

                                                'livingRooms' => $this->listingcategory->living_rooms,
                                                'bedrooms' => $this->listingcategory->bedrooms,
                                                'bathrooms' => $this->listingcategory->bathrooms,
                                                'view' => $this->listingcategory->view,
                                                'securitySystem' => explode(', ', $this->listingcategory->security_system),
                                                'facilities' => explode(', ', $this->listingcategory->facilities),
                                                'amenities' => explode(', ', $this->listingcategory->amenities),
                                                'services' => explode(', ', $this->listingcategory->services),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Villasimg::where('villa_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,

                                            // Highlight fields
                                            'detaila'       => $this->listingcategory->detaila,
                                            'answerdetaila' => $this->listingcategory->answerdetaila,

                                            'detailb'       => $this->listingcategory->detailb,
                                            'answerdetailb' => $this->listingcategory->answerdetailb,

                                            'detailc'       => $this->listingcategory->detailc,
                                            'answerdetailc' => $this->listingcategory->answerdetailc,



                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,


                                            'activities' => [
                                                'type' => $this->listingcategory->type,
                                                'equipment' => explode(', ', $this->listingcategory->equipment),
                                                'ageRequirement' => $this->listingcategory->age_requirement,
                                                'duration' => $this->listingcategory->duration,
                                                'language' => $this->listingcategory->language,
                                                'cancellation' => $this->listingcategory->cancellation,
                                                'safetyEquipment' => explode(', ', $this->listingcategory->safety_equipment),
                                                'monitor' => $this->listingcategory->monitor,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Activitiesimg::where('activity_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'electricaltools' => [
                                                'toolType' => $this->listingcategory->tool_type,
                                                'condition' => $this->listingcategory->condition,
                                                'voltage' => $this->listingcategory->voltage,
                                                'amperage' => explode(', ', $this->listingcategory->amperage),
                                                'cordLength' => explode(', ', $this->listingcategory->cord_length),
                                                'batteryLife' => explode(', ', $this->listingcategory->battery_life),
                                                'display' => $this->listingcategory->display,
                                                'frequency' => $this->listingcategory->frequency,
                                                'temperature' => explode(', ', $this->listingcategory->temperature),
                                                'voltageSensingRanges' => $this->listingcategory->voltage_sensing_ranges,
                                                'detector' => $this->listingcategory->detector,
                                                'operatingAltitude' => $this->listingcategory->operating_altitude,
                                                'compatible' => $this->listingcategory->compatible,
                                                'bindingAngle' => explode(', ', $this->listingcategory->bending_angle),
                                                'accessories' => $this->listingcategory->accessories,
                                                'style' => $this->listingcategory->style,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Electricaltoolsimg::where('electricaltool_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
                                        ],
                                    ],
                                ]);






                break;






            case 'excursions':



                                $this->listingcategory = Ladder::where('url', $url)->first();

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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'detaila'       => $this->listingcategory->detaila,
                                            'answerdetaila' => $this->listingcategory->answerdetaila,

                                            'detailb'       => $this->listingcategory->detailb,
                                            'answerdetailb' => $this->listingcategory->answerdetailb,

                                            'detailc'       => $this->listingcategory->detailc,
                                            'answerdetailc' => $this->listingcategory->answerdetailc,



                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'excursions' => [
                                                'excursionType' => $this->listingcategory->tool_type,
                                                'duration' => $this->listingcategory->condition,
                                                'meetingPoint' => $this->listingcategory->power_source,
                                                'includes' => explode(', ', $this->listingcategory->material),
                                                'notIncluded' => explode(', ', $this->listingcategory->height),
                                                'groupSize' => $this->listingcategory->weight,
                                                'languages' => explode(', ', $this->listingcategory->number_of_steps),
                                                'accessibility' => $this->listingcategory->load_capacity,

                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Laddersimg::where('ladder_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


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
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Mechanicaltoolsimg::where('mechanicaltool_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,
                                            'jobtype' => $this->listingcategory->type_service,


                                            'services' => [
                                                'languages' => explode(', ', $this->listingcategory->languages),
                                                'experience' => $this->listingcategory->experience,
                                                'type' => $this->listingcategory->type_service,

                                                'education' => $this->listingcategory->education,
                                                'deliveryTime' => $this->listingcategory->delivery_time,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Servicesimg::where('service_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'boats' => [
                                                'boatType' => $this->listingcategory->boat_type,
                                                'cruiseCapacity' => $this->listingcategory->capacity,
                                                'numberOfCabins' => $this->listingcategory->cabins,
                                                'berthsInCabin' => $this->listingcategory->berths_in_cabin,
                                                'dailyCruisingTime' => $this->listingcategory->cruising_time,
                                                'length' => $this->listingcategory->length,
                                                'security' => explode(', ', $this->listingcategory->security),
                                                'navigation' => explode(', ', $this->listingcategory->navigation),
                                                'kitchenEquipment' => explode(', ', $this->listingcategory->kitchen_equipment),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Boatsimg::where('boat_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'caravans' => [
                                                'gearbox' => $this->listingcategory->gearbox,


                                                'model' => $this->listingcategory->model,
                                                'sleepingSpaces' => $this->listingcategory->bedlinen,
                                                'pets' => $this->listingcategory->minimum_age,
                                                'insurance' => $this->listingcategory->year,


                                                'fuelType' => $this->listingcategory->fuel_type,
                                                'kitchenEquipment' => explode(', ', $this->listingcategory->kitchen_equipment),
                                                'toilet' => $this->listingcategory->toilet,
                                                'furniture' => explode(', ', $this->listingcategory->furniture),
                                                'accessories' => explode(', ', $this->listingcategory->accessories),
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Caravansimg::where('caravan_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'cars' => [
                                                'transmission' => $this->listingcategory->transmission,

                                                'model' => $this->listingcategory->model,
                                                'insurance' => $this->listingcategory->year,

                                                'fuelType' => $this->listingcategory->fuel_type,
                                                'numberOfDoors' => $this->listingcategory->number_of_doors,
                                                'condition' => $this->listingcategory->condition,
                                                'seats' => $this->listingcategory->seats,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Carsimg::where('car_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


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
                                                    'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                                ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Motosimg::where('moto_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,

                                            'scooters' => [
                                                'condition' => $this->listingcategory->condition,

                                                'model' => $this->listingcategory->model,
                                                'power' => $this->listingcategory->weight_capacity,
                                                'speed' => $this->listingcategory->maximum_speed,


                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Scootersimg::where('scooter_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'taxiaeroports' => [

                                                'model' => $this->listingcategory->model,
                                                'driverName' => $this->listingcategory->brand_name,
                                                'vehicleNumber' => $this->listingcategory->year,
                                                'driverContact' => $this->listingcategory->detailc,
                                                'taxiType' => $this->listingcategory->answerdetailc,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'storage' => $this->listingcategory->storage,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Taxiaeroportsimg::where('taxiaeroport_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'transportations' => [

                                                'model' => $this->listingcategory->model,
                                                'driverName' => $this->listingcategory->food_allowed,
                                                'vehicleNumber' => $this->listingcategory->year,
                                                'type' => $this->listingcategory->type,


                                                'passengers' => $this->listingcategory->passengers,
                                                'luggage' => $this->listingcategory->luggage,
                                                'condition' => $this->listingcategory->condition,
                                                'duration' => explode(', ', $this->listingcategory->duration),
                                                'gearbox' => $this->listingcategory->gearbox,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],


                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Transportationsimg::where('transportation_id', $this->listingcategory->id)->get()->map(function ($image) {
                                                return $image->picture;
                                            }),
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
                                            'phone' => $this->listingcategory->phone,
                                            'currency' => $this->listingcategory->currency,
                                            'per' => $this->listingcategory->typea,


                                                            // QA fields
                                            'questiona' => $this->listingcategory->questiona,
                                            'answera'   => $this->listingcategory->answera,

                                            'questionb' => $this->listingcategory->questionb,
                                            'answerb'   => $this->listingcategory->answerb,

                                            'questionc' => $this->listingcategory->questionc,
                                            'answerc'   => $this->listingcategory->answerc,

                                            // Policy fields
                                            'policiea'  => $this->listingcategory->policiea,
                                            'policieb'  => $this->listingcategory->policieb,
                                            'policiec'  => $this->listingcategory->policiec,
                                            'policied'  => $this->listingcategory->policied,


                                            'status' => $this->listingcategory->status,
                                            'country' => $this->listingcategory->country,
                                            'id' => $this->listingcategory->id,
                                            'url' => $this->listingcategory->url,
                                            'created_at' => $this->listingcategory->created_at,


                                            'velos' => [
                                                'bikeType' => $this->listingcategory->bike_type,
                                                'seatpost' => $this->listingcategory->seatpost,
                                                'condition' => $this->listingcategory->condition,
                                                'storage' => explode(', ', $this->listingcategory->storage),



                                                'fork' => $this->listingcategory->fork,
                                                'gear' => $this->listingcategory->gear,
                                                'moreDetails' => explode(', ', $this->listingcategory->more_details),
                                            ],



                                            'zip' => $this->listingcategory->zip,'listingid' => $id,
                                            'category' => $this->category,
                                            'images' => Velosimg::where('velo_id', $this->listingcategory->id)->get()->map(function ($image) {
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

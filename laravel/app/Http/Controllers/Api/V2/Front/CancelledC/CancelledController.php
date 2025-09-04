<?php

namespace App\Http\Controllers\Api\V2\Front\CancelledC;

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

use App\Models\Onlinestore;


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




use App\Models\Job  ;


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


use App\Models\Article  ;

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


use App\Models\Listingsimg;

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





class CancelledController extends JsonApiController
{



    public function index(JsonApiRoute $route, Store $store)
    {
        $listings = Listing::all();
        $stores = Onlinestore::all();
        $articles = Article::all();


        $getJobOrServiceType = function ($listing) {
            $removeSpecialCharacters = function ($string) {
                // Replace special characters with hyphens, keep accented characters
                $string = preg_replace('/[^a-zA-Z0-9\p{L}\s-]/u', '-', $string); // Allow letters, digits, spaces, hyphens, and accented characters

                // Replace multiple hyphens with a single hyphen
                $string = preg_replace('/-+/', '-', $string);

                // Replace spaces with hyphens, trim, and convert to lowercase
                return strtolower(trim(preg_replace('/\s+/', '-', $string), '-'));
            };

            if ($listing->category === 'jobs') {
                $job = Job::where('url', $listing->url)->first();
                return $job ? $removeSpecialCharacters($job->responsibilities) : null;
            } elseif ($listing->category === 'services') {
                $service = Service::where('url', $listing->url)->first();
                return $service ? $removeSpecialCharacters($service->type_service) : null;
            } elseif ($listing->category === 'restaurants') {
                $restaurant = Mobilier::where('url', $listing->url)->first();
                return $restaurant ? $removeSpecialCharacters($restaurant->theme) : null;
            } elseif ($listing->category === 'activities') {
                $activitie = Activity::where('url', $listing->url)->first();
                return $activitie ? $removeSpecialCharacters($activitie->type) : null;
            } elseif ($listing->category === 'tours') {
                $tour = Photographie::where('url', $listing->url)->first();
                return $tour ? $removeSpecialCharacters($tour->brand_name) : null;
            } elseif ($listing->category === 'excursions') {
                $excursion = Ladder::where('url', $listing->url)->first();
                return $excursion ? $removeSpecialCharacters($excursion->tool_type) : null;
            }

            return null; // Return null if not jobs or services
        };





        // Ensure JSON:API compliance
        return response()->json([
            'listings' => $listings->map(function ($listing) use ($getJobOrServiceType) {

                $jobtype = $getJobOrServiceType($listing);

                return [
                    'type' => 'listings',
                    'id' => $listing->id,
                    'attributes' => [
                        'category' => $listing->category,
                        'url' => $listing->url,
                        'title' => $listing->title,
                        'city' => $listing->city,
                        'price' => $listing->price,
                        'type' => $jobtype,
                        'status' => $listing->status,
                        'picture' => $listing->picture,
                        'id' => $listing->id,
                        'user_id' => $listing->user_id,
                        'created_at' => $listing->created_at,
                        'updated_at' => $listing->updated_at,
                    ],
                    'relationships' => [
                        'user' => [
                            'data' => [
                                'type' => 'users',
                                'id' => $listing->user_id,
                            ],
                        ],
                    ],
                ];
            }),
            'stores' => $stores->map(function ($store) {
                return [
                    'type' => 'stores',
                    'id' => $store->id,
                    'attributes' => [
                        'url' => $store->url,
                        'name' => $store->name,
                        'created_at' => $store->created_at,
                        'updated_at' => $store->updated_at,
                    ],
                ];
            }),
            'articles' => $articles->map(function ($article) {
                return [
                    'type' => 'articles',
                    'id' => $article->id,
                    'attributes' => [
                        'url' => $article->url,
                        'title' => $article->title,
                        'created_at' => $article->created_at,
                        'updated_at' => $article->updated_at,
                        'image' => $article->thumb,
                        'content' => $article->content,

                    ],
                ];
            }),
        ]);
    }





    public function show(JsonApiRoute $route, Store $store)
    {


         $listingId = $route->resourceId();



        $listing = Listing::find($listingId);


        if (!$listing) {
            return response()->json(['error' => 'listing not found'], 404);
        }







        return response()->json([
            'data' => [
                'id' => $listing->id,
                'type' => 'listing',
                'attributes' => [
                        'category' => $listing->category,
                        'url' => $listing->url,
                        'title' => $listing->title,
                        'city' => $listing->city,
                        'price' => $listing->price,
                        'status' => $listing->status,
                        'picture' => $listing->picture,
                        'id' => $listing->id,

                        'user_id' => $listing->user_id,
                        'created_at' => $listing->created_at,
                        'updated_at' => $listing->updated_at,
                    ],

            ],

        ]);





    }



    public function store(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|image|max:2048', // Validate images if present
        ]);

        // Initialize an array to hold the image paths
        $picturerelativePath = null;

                // Handle image uploads
                if ($request->hasFile('data.attributes.picture')) {
                    $picturefile = $request->file('data.attributes.picture');
                    $picturePath = Storage::disk('public')->put('images', $picturefile);
                    $picturerelativePath = '/' . $picturePath; // Prepend '/' to make it a relative path
                }


        $name = $request->input('data.attributes.name');
        $description = $request->input('data.attributes.description');



        $collection = new Collection();
        $collection->description = $description;
        $collection->name = $name;

        $collection->picture = $picturerelativePath;

        $collection->user_id = $user->id;
        $collection->save();





        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,

                    'created_at' => $collection->created_at,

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






    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|image|max:2048', // Validate images if present
        ]);

        $collection = Collection::findOrFail($route->resourceId());

        // Handle image uploads
        if ($request->hasFile('data.attributes.picture')) {
            // Delete the old picture if exists
            if ($collection->picture) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $collection->picture));
            }
            $pictureFile = $request->file('data.attributes.picture');
            $picturePath = Storage::disk('public')->put('images', $pictureFile);
            $collection->picture = '/' . $picturePath; // Prepend '/' to make it a relative path
        }

        $collection->name = $request->input('data.attributes.name');
        $collection->description = $request->input('data.attributes.description');
        $collection->save();

        // Return a JSON:API compliant response
        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'created_at' => $collection->created_at,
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
        ], 200); // 200 OK status code
    }





}

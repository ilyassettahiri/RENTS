<?php

namespace App\Http\Controllers\Api\V2\Front\ListingFrontC;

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


use App\Models\Review;

use App\Models\Reviewreply;

use App\Models\Favorite;

use App\Models\Listing;
use App\Models\User;

use App\Models\Reservation;

use App\Models\Onlinestore;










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

use App\Models\Generaleinfo;





class DetailListingFrontController extends JsonApiController
{



    public function getListingpic(Request $request, $category, $url)
    {


        switch ($category) {
            case 'apartments':
                $listingCategory = Apartment::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {


                    return $image->picturesxlarge;
                });
                break;



            case 'activities':
                $listingCategory = Activity::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;


            case 'boats':
                $listingCategory = Boat::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;





            case 'cameras':
                $listingCategory = Camera::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'caravans':
                $listingCategory = Caravan::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;

            case 'cars':
                $listingCategory = Car::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;




            case 'electrical-tools':
                $listingCategory = Electricaltool::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;


            case 'mechanical-tools':
                $listingCategory = Mechanicaltool::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'motorcycles':
                $listingCategory = Moto::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'tours':
                $listingCategory = Tour::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;





            case 'riads':
                $listingCategory = Riad::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'scooters':
                $listingCategory = Scooter::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;

            case 'services':
                $listingCategory = Service::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'surf':
                $listingCategory = Surf::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;



            case 'airport-taxis':
                $listingCategory = Taxiaeroport::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;





            case 'transportation':
                $listingCategory = Transportation::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;

            case 'bicycles':
                $listingCategory = Velo::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;

            case 'villas':
                $listingCategory = Villa::where('url', $url)->first();
                $images = $listingCategory->servicesimg->map(function ($image) {

                    return $image->picturesxlarge;
                });
                break;

            default:
                $listingCategory = null; // Or handle the default case as needed
                $images = [];
                break;
        }


        if ($listingCategory) {
            return response()->json([


                'images' => $images,
            ]);
        } else {
            return response()->json(['message' => 'Invalid category or no listing found'], 404);
        }

    }



    public function createReview(Request $request, $category, $url)
    {



                // Validate the request data
                $validatedData = $request->validate([
                    'name' => 'required|string|max:255',
                    'email' => 'required|email|max:255',
                    'description' => 'required|string|max:255',
                    'rating' => 'required|numeric|min:1|max:5',

                ]);











            switch ($category) {




                        case 'surf':



                            $listingcategory = Surf::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'surf_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;








                        case 'cameras':



                            $listingcategory = Camera::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'camera_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);




                            break;






                        case 'tours':



                            $listingcategory = Tour::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'tour_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;





                        case 'apartments':



                            $listingcategory = Apartment::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'apartment_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;








                        case 'riads':



                            $listingcategory = Riad::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'riad_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;







                        case 'villas':



                            $listingcategory = Villa::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'villa_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;






                        case 'activities':



                            $listingcategory = Activity::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'activity_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;






                        case 'electrical-tools':



                            $listingcategory = Electricaltool::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'electricaltool_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);






                            break;






                        case 'mechanical-tools':



                            $listingcategory = Mechanicaltool::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'mechanicaltool_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;




                        case 'services':



                            $listingcategory = Service::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'service_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);





                            break;






                        case 'boats':



                            $listingcategory = Boat::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'boat_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);




                            break;





                        case 'caravans':



                            $listingcategory = Caravan::where('url', $url)->first();



                            $review = Review::create([
                                'name' => $validatedData['name'],
                                'rating' => $validatedData['rating'],
                                'email' => $validatedData['email'],
                                'url' =>$url ,
                                'category' =>$category ,
                                'listings_thumb' =>$listingcategory->picture ,
                                'listings_title' =>$listingcategory->title ,
                                'listings_price' =>$listingcategory->price ,

                                'description' =>$validatedData['description'],



                                'caravan_id' =>$listingcategory->id,
                                'user_id'=> $listingcategory->user_id,

                                'onlinestore_id'=> $listingcategory->user_id,


                            ]);




                            return response()->json([
                                'data' => [
                                    'type' => $category,
                                    'id' => $review->id,
                                    'attributes' => [
                                        'name' => $review->name,
                                        'rating' => $review->rating,
                                        'description' => $review->description,
                                        'created_at' => $review->created_at->toIso8601String(),





                                    ],
                                ],
                            ]);




                            break;





                        case 'cars':



                        $listingcategory = Car::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'car_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;






                    case 'motorcycles':



                        $listingcategory = Moto::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'moto_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;





                    case 'scooters':



                        $listingcategory = Scooter::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'scooter_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;






                    case 'airport-taxis':



                        $listingcategory = Taxiaeroport::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'taxiaeroport_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;





                    case 'transportation':



                        $listingcategory = Transportation::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'transportation_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;







                    case 'bicycles':



                        $listingcategory = Velo::where('url', $url)->first();



                        $review = Review::create([
                            'name' => $validatedData['name'],
                            'rating' => $validatedData['rating'],
                            'email' => $validatedData['email'],
                            'url' =>$url ,
                            'category' =>$category ,
                            'listings_thumb' =>$listingcategory->picture ,
                            'listings_title' =>$listingcategory->title ,
                            'listings_price' =>$listingcategory->price ,

                            'description' =>$validatedData['description'],



                            'velo_id' =>$listingcategory->id,
                            'user_id'=> $listingcategory->user_id,

                            'onlinestore_id'=> $listingcategory->user_id,


                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $review->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'rating' => $review->rating,
                                    'description' => $review->description,
                                    'created_at' => $review->created_at->toIso8601String(),





                                ],
                            ],
                        ]);





                        break;






                    default:
                        // Default code
                        break;
            }






    }




    public function addToHelpful(Request $request, $category, $url, $reviewId)
    {
        $review = Review::find($reviewId);

        if ($review) {
            $review->like += 1;
            $review->save();

            return response()->json([
                'success' => true,
                'likes' => $review->like
            ]);
        }

        return response()->json(['success' => false], 404);
    }



    public function createReviewReply(Request $request, $category, $url, $reviewId)
    {
                        $review = Review::find($reviewId);

                        $user = Auth::user();

                        // Validate the request data
                        $validatedData = $request->validate([
                            'message' => 'required|string|max:255',


                        ]);




                        $Reviewreply = Reviewreply::create([
                            'message' => $validatedData['message'],


                            'picture' => $user->profile_image ,
                            'name' => $user->name ,
                            'email' => $user->email ,




                            'review_id' =>$reviewId,
                            'user_id'=> $user->id,

                        ]);




                        return response()->json([
                            'data' => [
                                'type' => $category,
                                'id' => $Reviewreply->id,
                                'attributes' => [
                                    'name' => $review->name,
                                    'message' => $Reviewreply->message,
                                    'picture' => $Reviewreply->picture,
                                    'created_at' => $Reviewreply->created_at->toIso8601String(),





                                ],
                            ],
                        ]);



    }






}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use LaravelJsonApi\Core\Document\Error;
use Illuminate\Support\Facades\Auth;
use App\Models\Collection;
use Illuminate\Support\Facades\Log;


use Illuminate\Support\Str;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Intervention\Image\Encoders\AutoEncoder;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\Encoders\GifEncoder;

use App\Models\Listing;



use App\Models\Surf  ;




use App\Models\Tour  ;

use App\Models\Excursion  ;


use App\Models\Apartment  ;
use App\Models\Riad  ;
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





use App\Models\User;


class UploadController extends Controller
{


    function generateUniqueFileName($extension = 'webp')
    {

        $randomString = bin2hex(random_bytes(16)); // Generate a random 32-character hexadecimal string
        $shuffledString = str_shuffle($randomString); // Shuffle the string for added randomness
        return $shuffledString . '.' . $extension;

    }


    // All three are always passed (PHP 8 warned on every request: an optional parameter before a
    // required one; it becomes an error in a future PHP version).
    function generateUniqueFileNameListing($category, $extension, $city)
    {

        $uniqueId = uniqid();

        return $category . '-for-rent-in-' . $city . '_' . $uniqueId . '.' . $extension;


    }


    public function upload(Request $request)
    {
        // Validate the request
        $request->validate([
            'attachment' => 'required|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        // Get the authenticated user
        $user = Auth::user();
        if (!$user) {
            return response()->json([
                'errors' => [
                    'title' => 'Unauthorized',
                    'detail' => 'User not authenticated',
                    'status' => '401',
                ]
            ], 401);
        }

        $manager = new ImageManager(new Driver());

        $file = $request->file('attachment');
        $imagelarge = $manager->read($file->getRealPath());




        $imagelarge->scaleDown(width: 100);




        $fileNamelarge = $this->generateUniqueFileName('webp');



        $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 90));




        $encodedImagelarge->save($fileNamelarge);






        $filePathlarge = Storage::disk('spaces')->put('storage/userimages/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');




        $relativePathlarge = '/userimages/' . $fileNamelarge;
        $relativePath = $relativePathlarge;






        $user->profile_image = $relativePath;
        $user->save();

        unlink($fileNamelarge);


        return response()->json(compact('relativePath'), 201);
    }


    public function uploadcollection(Request $request)
    {




            $request->validate([
                'attachment' => 'required|mimes:jpg,jpeg,png,webp|max:10240',
            ]);






        $manager = new ImageManager(new Driver());

        $file = $request->file('attachment');


        $imagelarge = $manager->read($file->getRealPath());




        $imagelarge->scaleDown(width: 400);




        $fileNamelarge = $this->generateUniqueFileName('webp');



        $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 95));




        $encodedImagelarge->save($fileNamelarge);






        $filePathlarge = Storage::disk('spaces')->put('storage/collectionimages/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');




        $relativePath = $fileNamelarge;


        unlink($fileNamelarge);



            return response()->json(compact('relativePath'), 201);
    }




    public function uploadstore(Request $request)
    {



        // Validate only if the fields are present in the request
        $request->validate([
            'attachmentpicture' => 'nullable|mimes:jpg,jpeg,png,webp|max:10240', // Validate only if attachmentpicture is present
            'attachmentprofile' => 'nullable|mimes:jpg,jpeg,png,webp|max:10240', // Validate only if attachmentprofile is present
        ]);




        // Initialize variables for image paths
        $picturerelativePath = null;
        $profil_picturerelativePath = null;



        if ($request->hasFile('attachmentpicture')) {
            $files = $request->file('attachmentpicture');


                $filePath = Storage::disk('public')->put('images', $files);
                $picturerelativePath = '/' . $filePath; // Prepend '/' to make it a relative path




        }



        if ($request->hasFile('attachmentprofile')) {
            $files = $request->file('attachmentprofile');


                $filePathaa = Storage::disk('public')->put('images', $files);
                $profil_picturerelativePath = '/' . $filePathaa; // Prepend '/' to make it a relative path


        }




        /*$manager = new ImageManager(new Driver());

        if ($request->hasFile('attachmentpicture')) {
            $file = $request->file('attachmentpicture');


                try {


                    $imagelarge = $manager->read($file->getRealPath());



                    $imagelarge->scaleDown(width: 2000);




                    $fileNamelarge = $this->generateUniqueFileName('webp');



                    $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 90));




                    $encodedImagelarge->save($fileNamelarge);






                    $filePathlarge = Storage::disk('spaces')->put('storage/storelarge/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');




                    $relativePathlarge = '/storelarge/' . $fileNamelarge;
                    $picturerelativePath = $relativePathlarge;


                    unlink($fileNamelarge);




                } catch (\Exception $e) {
                    Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                }

        }


        if ($request->hasFile('attachmentprofile')) {
            $file = $request->file('attachmentprofile');


                try {


                    $imagesmall = $manager->read($file->getRealPath());



                    $imagesmall->scaleDown(width: 100);




                    $fileNamesmall = $this->generateUniqueFileName('webp');



                    $encodedImagesmall = $imagesmall->encode(new WebpEncoder(quality: 90));




                    $encodedImagesmall->save($fileNamesmall);






                    $filePathsmall = Storage::disk('spaces')->put('storage/storesmall/' . $fileNamesmall, file_get_contents($fileNamesmall), 'public');




                    $relativePathsmall = '/storesmall/' . $fileNamesmall;
                    $profil_picturerelativePath = $relativePathsmall;


                    unlink($fileNamesmall);



                } catch (\Exception $e) {
                    Log::error('Image upload and processing failed.', ['error' => $e->getMessage()]);
                }

        }*/






        return response()->json([
            'picturerelativePath' => $picturerelativePath,
            'profil_picturerelativePath' => $profil_picturerelativePath,
        ], 201);

    }


    public function uploadlisting(Request $request)
    {



                // Security: the store app sends the photos as attachment[], but the old rule checked
                // data.attributes.images.*, which is never sent, so any file was stored in the public
                // folder (HTML and SVG pages with scripts included). Photos only, checked by content.
                $request->validate([
                    'attachment' => 'required|array|max:30',
                    'attachment.*' => 'file|image|mimes:jpg,jpeg,png,webp|max:10240',
                ]);







                // Initialize an array to hold the image paths
                $imagePathslarge = [];
                $imagePathssmall = [];

                $imagePathsxlarge = [];

                $thumb = null;


                $category = $request->input('selectedCategory');

                $city = $request->input('city');



                /*$manager = new ImageManager(new Driver());

                if ($request->hasFile('attachment')) {
                    $files = $request->file('attachment');

                    foreach ($files as $index => $file) {
                        try {


                            // The photo is decoded once (it was decoded three times, ~48 MB each for a 12 MP phone
                            // photo, which could exceed PHP's memory limit): shrink to the largest size, then copy that.
                            $imagexlarge = $manager->read($file->getRealPath());
                            $imagexlarge->scaleDown(width: 1500);
                            $imagelarge = clone $imagexlarge;
                            $imagelarge->scaleDown(width: 700);
                            $imagesmall = clone $imagexlarge;
                            $imagesmall->scaleDown(width: 500);





                            $fileNamelarge = $this->generateUniqueFileNameListing($category, 'webp', $city);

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
                }*/




                if ($request->hasFile('attachment')) {
                    $files = $request->file('attachment');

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






        return response()->json([
            'imagePathslarge' => $imagePathslarge,
            'imagePathssmall' => $imagePathssmall,
            'imagePathsxlarge' => $imagePathsxlarge,
            'thumb' => $thumb
        ], 201);


    }



}

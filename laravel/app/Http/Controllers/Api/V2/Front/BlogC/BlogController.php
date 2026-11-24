<?php

namespace App\Http\Controllers\Api\V2\Front\BlogC;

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
use Illuminate\Support\Facades\DB;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Intervention\Image\Encoders\AutoEncoder;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\Encoders\GifEncoder;


use App\Models\Blog;
use App\Models\Article;
use App\Models\Blogcategory;

use App\Models\Blogtag;

use App\Models\Author;





use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;






class BlogController extends JsonApiController
{



    function generateUniqueFileName($extension = 'webp')
    {
        $uniqueId = uniqid();
        return 'rents_ma-morocco-rental-marketplace_' . $uniqueId . '.' . $extension;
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



    public function index(JsonApiRoute $route, Store $store)
    {
        $blog = Blog::find(1);

        // Fetch all blog categories and their articles
        $blogcategories = Blogcategory::with('articles')->get();

        // Get all articles for the blog
        $articles = $blog->articles()
        ->with('author', 'blogtags')
        ->orderBy('created_at', 'desc') // Order by most recent
        ->get();

        // Map articles to their JSON:API structure
        $articlesData = $articles->map(function ($article) {
            return [
                'type' => 'articles',
                'id' => $article->id,
                'attributes' => [
                    'blog_id' => $article->blog_id,
                    'title' => $article->title,
                    'actor' => $article->actor,
                    'url' => $article->url,
                    'category' => $article->category,
                    'tag' => $article->blogtags->pluck('name'), // Assuming you have a name attribute in the Tag model
                    'thumb' => $article->thumb,
                    'content' => $article->content,
                    'created_at' => $article->created_at,
                    'updated_at' => $article->updated_at,
                    'author' => [
                        'name' => $article->author->name,
                        'bio' => $article->author->bio,
                        'picture' => $article->author->picture, // Assuming you have a profile_picture attribute in the Author model
                    ],
                ],
            ];
        });

        // Map blog categories to their JSON:API structure
        $blogcategoriesData = $blogcategories->map(function ($blogcategory) {
            return [
                'type' => 'blogcategories',
                'id' => $blogcategory->id,
                'attributes' => [
                    'name' => $blogcategory->name,
                    'thumb' => $blogcategory->thumb, // Assuming you have a thumb attribute
                    'article_count' => $blogcategory->articles->count(),
                ],
            ];
        });

        // Ensure JSON:API compliance
        return response()->json([
            'data' => [
                'articles' => $articlesData,
                'blogcategories' => $blogcategoriesData,
            ],
        ]);
    }




    public function getBlogFetsh(Request $request)
    {


        $limit = 12;

        $page = $request->query('include');




        $blog = Blog::find(1);

        // Fetch all blog categories and their articles
        $blogcategories = Blogcategory::with('articles')->get();

        $articlesPaginator = $blog->articles()
        ->with('author', 'blogtags')
        ->orderBy('created_at', 'desc')
        ->paginate($limit, ['*'], 'page', $page);

        $articles = $articlesPaginator->getCollection();


        // Map articles to their JSON:API structure
        $articlesData = $articles->map(function ($article) {
            return [
                'type' => 'articles',
                'id' => $article->id,
                'attributes' => [
                    'blog_id' => $article->blog_id,
                    'title' => $article->title,
                    'actor' => $article->actor,
                    'url' => $article->url,
                    'category' => $article->category,
                    'tag' => $article->blogtags->pluck('name'), // Assuming you have a name attribute in the Tag model
                    'thumb' => $article->thumb,
                    'content' => $article->content,
                    'created_at' => $article->created_at,
                    'updated_at' => $article->updated_at,
                    'author' => [
                        'name' => $article->author->name,
                        'bio' => $article->author->bio,
                        'picture' => $article->author->picture, // Assuming you have a profile_picture attribute in the Author model
                    ],
                ],
            ];
        });

        // Map blog categories to their JSON:API structure
        $blogcategoriesData = $blogcategories->map(function ($blogcategory) {
            return [
                'type' => 'blogcategories',
                'id' => $blogcategory->id,
                'attributes' => [
                    'name' => $blogcategory->name,
                    'thumb' => $blogcategory->thumb, // Assuming you have a thumb attribute
                    'article_count' => $blogcategory->articles->count(),
                ],
            ];
        });

        // Ensure JSON:API compliance
        return response()->json([
            'data' => [
                'articles' => $articlesData,
                'blogcategories' => $blogcategoriesData,
                'total'          => $articlesPaginator->total(),

            ],
        ]);
    }


    public function store(JsonApiRoute $route, Store $store)
    {



        $request = app('request'); // Retrieve the current request


        // Validate the request
        $validated = $request->validate([
            'title' => 'required|string',
            'content' => 'required|string',
            'thumb' => 'required|file', // Validate the thumb as a file
            'blogcategory' => 'required|string',
            'tags' => 'required|array|min:1',
            'tags.*' => 'string',
            'author' => 'required|string',
        ]);

        $picturerelativePath = null;

        $manager = new ImageManager(new Driver());


        $file = $request->file('thumb');







        $imagelarge = $manager->read($file->getRealPath());



        $imagelarge->scaleDown(width: 800);




        $fileNamelarge = $this->generateUniqueFileName('webp');



        $encodedImagelarge = $imagelarge->encode(new WebpEncoder(quality: 80));




        $encodedImagelarge->save($fileNamelarge);






        $filePathlarge = Storage::disk('spaces')->put('storage/blog/' . $fileNamelarge, file_get_contents($fileNamelarge), 'public');





        $picturerelativePath = '/blog/' . $fileNamelarge;















        //$filePath = Storage::disk('public')->put('storage/images', $file, 'public');






        // Extract data from the request
        $title = $request->input('title');
        $content = $request->input('content');
        $thumb =  $picturerelativePath;
        $blogcategoryName = $request->input('blogcategory');
        $tagNames = $request->input('tags');
        $authorName = $request->input('author');

        // Fetch the IDs for blogcategory, tags, and author
        $blogcategory = Blogcategory::where('name', $blogcategoryName)->firstOrFail();
        $tags = Blogtag::whereIn('name', $tagNames)->get();
        $author = Author::where('name', $authorName)->firstOrFail();

        $url = $this->generateUrl($title);

        // Create the article
        $article = Article::create([
            'title' => $title,
            'content' => $content,
            'thumb' => $thumb,
            'url' => $url,
            'blogcategory_id' => $blogcategory->id,
            'author_id' => $author->id,
            'blog_id' => 1,
        ]);

        // Insert into the article_tag table
        foreach ($tags as $tag) {
            DB::table('article_tag')->insert([
                'article_id' => $article->id,
                'blogtag_id' => $tag->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return response()->json([
            'data' => [
                'type' => 'articles',
                'id' => $article->id,
                'attributes' => [
                    'title' => $article->title,
                    'content' => $article->content,
                    'thumb' => $article->thumb,
                    'url' => $article->url,
                    'created_at' => $article->created_at,
                ]
            ]
        ]);



    }






    public function update(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $request = app('request'); // Retrieve the current request

        // Validate the request
        $request->validate([
            'data.attributes.name' => 'required|string',
            'data.attributes.description' => 'required|string',
            'data.attributes.picture' => 'sometimes|mimes:jpg,jpeg,png,webp|max:2048', // Validate images if present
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

    public function show(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $collection = Collection::where('user_id', $user->id)->findOrFail($route->resourceId());

        return response()->json([
            'data' => [
                'type' => 'collections',
                'id' => $collection->id,
                'attributes' => [
                    'name' => $collection->name,
                    'picture' => $collection->picture,
                    'description' => $collection->description,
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
        ]);
    }



}

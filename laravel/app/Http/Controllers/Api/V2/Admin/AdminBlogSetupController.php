<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Models\Author;
use App\Models\Blogcategory;
use App\Models\Blogtag;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

/**
 * Blog setup for the admin dashboard (admin.rents.ma > Blog setup), super-admin only:
 *   GET    admin/blog-setup                     categories, authors and tags, with their article counts
 *   POST   admin/blog-setup/{kind}              add      (kind: categories | authors | tags; multipart)
 *   POST   admin/blog-setup/{kind}/{id}         change   (multipart; picture optional)
 *   DELETE admin/blog-setup/{kind}/{id}         delete, only when no article uses it
 * Pictures are resized to WebP in memory and stored on Spaces where the site already reads them:
 * storage/blogcategoryimg/<file> (categories, 400 px) and storage/authorimg/<file> (authors, 200 px).
 * The column keeps the file name only, like the existing rows.
 */
class AdminBlogSetupController extends Controller
{
    private const KINDS = [
        'categories' => ['model' => Blogcategory::class, 'table' => 'blogcategories', 'image' => 'thumb', 'folder' => 'storage/blogcategoryimg/', 'width' => 400],
        'authors' => ['model' => Author::class, 'table' => 'authors', 'image' => 'picture', 'folder' => 'storage/authorimg/', 'width' => 200],
        'tags' => ['model' => Blogtag::class, 'table' => 'blogtags', 'image' => null],
    ];

    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    public function index(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        return response()->json(['data' => $this->everything()]);
    }

    public function store(Request $request, string $kind)
    {
        return $this->save($request, $kind, null);
    }

    public function update(Request $request, string $kind, $id)
    {
        return $this->save($request, $kind, $id);
    }

    public function destroy(Request $request, string $kind, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $k = self::KINDS[$kind] ?? abort(404);
        $item = $k['model']::findOrFail($id);

        $used = $this->articleCount($kind, $item->id);
        if ($used > 0) {
            return response()->json(['message' => "Used by {$used} article(s). Move those articles first."], 422);
        }
        $item->delete();

        return response()->json(['data' => $this->everything()]);
    }

    private function save(Request $request, string $kind, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $k = self::KINDS[$kind] ?? abort(404);
        $item = $id ? $k['model']::findOrFail($id) : new $k['model']();

        $rules = ['name' => ['required', 'string', 'max:100', Rule::unique($k['table'], 'name')->ignore($item->id)]];
        if ($k['image']) {
            $rules['image'] = 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240';
        }
        if ($kind === 'authors') {
            $rules['bio'] = 'nullable|string|max:1000';
        }
        $data = $request->validate($rules);

        $item->name = trim($data['name']);
        if ($kind === 'authors') {
            $item->bio = isset($data['bio']) ? trim(strip_tags($data['bio'])) : $item->bio;
        }
        if ($k['image'] && $request->hasFile('image')) {
            $image = (new ImageManager(new Driver()))->read($request->file('image')->getRealPath());
            $image->scaleDown(width: $k['width']);
            $file = Str::singular($kind) . '-' . Str::random(20) . '.webp';
            Storage::disk('spaces')->put($k['folder'] . $file, (string) $image->encode(new WebpEncoder(quality: 85)), 'public');
            $item->{$k['image']} = $file;
        }
        $item->save();

        return response()->json(['data' => $this->everything()], $id ? 200 : 201);
    }

    private function articleCount(string $kind, int $id): int
    {
        return match ($kind) {
            'categories' => DB::table('articles')->where('blogcategory_id', $id)->count(),
            'authors' => DB::table('articles')->where('author_id', $id)->count(),
            'tags' => DB::table('article_tag')->where('blogtag_id', $id)->count(),
        };
    }

    private function everything(): array
    {
        $byCategory = DB::table('articles')->groupBy('blogcategory_id')->selectRaw('blogcategory_id as id, count(*) as n')->pluck('n', 'id');
        $byAuthor = DB::table('articles')->groupBy('author_id')->selectRaw('author_id as id, count(*) as n')->pluck('n', 'id');
        $byTag = DB::table('article_tag')->groupBy('blogtag_id')->selectRaw('blogtag_id as id, count(*) as n')->pluck('n', 'id');

        return [
            'categories' => Blogcategory::orderBy('name')->get()->map(fn ($c) => [
                'id' => (string) $c->id, 'name' => $c->name, 'image' => $c->thumb ? 'blogcategoryimg/' . $c->thumb : null, 'articles' => (int) ($byCategory[$c->id] ?? 0),
            ])->values(),
            'authors' => Author::orderBy('name')->get()->map(fn ($a) => [
                'id' => (string) $a->id, 'name' => $a->name, 'bio' => $a->bio, 'image' => $a->picture ? 'authorimg/' . $a->picture : null, 'articles' => (int) ($byAuthor[$a->id] ?? 0),
            ])->values(),
            'tags' => Blogtag::orderBy('name')->get()->map(fn ($t) => [
                'id' => (string) $t->id, 'name' => $t->name, 'articles' => (int) ($byTag[$t->id] ?? 0),
            ])->values(),
        ];
    }
}

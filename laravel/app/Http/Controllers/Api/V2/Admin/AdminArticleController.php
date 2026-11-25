<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Author;
use App\Models\Blogcategory;
use App\Models\Blogtag;
use App\Support\ArticleHtml;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

/**
 * Blog articles for the admin dashboard (admin.rents.ma), super-admin only:
 *   GET    admin/articles           ?q=&page=   list (+ categories, authors, tags for the form)
 *   GET    admin/articles/{id}                  one article, full content
 *   POST   admin/articles                       create (multipart: title, content, thumb, ...)
 *   POST   admin/articles/{id}                  update (multipart; thumb optional)
 *   DELETE admin/articles/{id}                  delete
 * Replaces the old JSON:API store/update, which had no sign-in check and was switched off.
 * Content is HTML, cleaned by ArticleHtml (the site inserts it as raw HTML). Cover photos are
 * resized to 800 px WebP and stored on Spaces under storage/blog/, like before.
 */
class AdminArticleController extends Controller
{
    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    private function options(): array
    {
        return [
            'categories' => Blogcategory::orderBy('name')->get(['id', 'name'])->map(fn ($c) => ['id' => (string) $c->id, 'name' => $c->name])->values(),
            'authors' => Author::orderBy('name')->get(['id', 'name'])->map(fn ($a) => ['id' => (string) $a->id, 'name' => $a->name])->values(),
            'tags' => Blogtag::orderBy('name')->get(['id', 'name'])->map(fn ($t) => ['id' => (string) $t->id, 'name' => $t->name])->values(),
        ];
    }

    private function present(Article $a, bool $withContent = false): array
    {
        return array_filter([
            'id' => (string) $a->id,
            'title' => $a->title,
            'url' => $a->url,
            'thumb' => $a->thumb,
            'category' => $a->blogcategory ? ['id' => (string) $a->blogcategory->id, 'name' => $a->blogcategory->name] : null,
            'author' => $a->author ? ['id' => (string) $a->author->id, 'name' => $a->author->name] : null,
            'tags' => $a->blogtags->map(fn ($t) => ['id' => (string) $t->id, 'name' => $t->name])->values(),
            'content' => $withContent ? $a->content : null,
            'created_at' => $a->created_at?->toIso8601String(),
            'updated_at' => $a->updated_at?->toIso8601String(),
        ], fn ($v) => $v !== null || !$withContent);
    }

    public function index(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate(['q' => 'nullable|string|max:100', 'page' => 'nullable|integer|min:1']);

        $page = Article::with(['blogcategory:id,name', 'author:id,name', 'blogtags:id,name'])
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where('title', 'like', "%{$v}%"))
            ->orderByDesc('created_at')
            ->paginate(25);

        return response()->json([
            'data' => collect($page->items())->map(fn ($a) => $this->present($a))->values(),
            'meta' => [
                'page' => $page->currentPage(), 'per_page' => $page->perPage(),
                'total' => $page->total(), 'last_page' => $page->lastPage(),
            ] + $this->options(),
        ]);
    }

    public function show(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $article = Article::with(['blogcategory:id,name', 'author:id,name', 'blogtags:id,name'])->findOrFail($id);

        return response()->json(['data' => $this->present($article, true), 'meta' => $this->options()]);
    }

    public function store(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $data = $this->validated($request, true);

        $article = DB::transaction(function () use ($data, $request) {
            $article = Article::create([
                'title' => $data['title'],
                'content' => ArticleHtml::clean($data['content']),
                'thumb' => $this->saveThumb($request),
                'url' => $this->uniqueUrl($data['title']),
                'blogcategory_id' => $data['blogcategory_id'],
                'author_id' => $data['author_id'],
                'blog_id' => 1, // the site's single blog
            ]);
            $article->blogtags()->sync($data['tags'] ?? []);
            return $article;
        });

        return response()->json(['data' => $this->present($article->fresh(['blogcategory', 'author', 'blogtags']), true)], 201);
    }

    public function update(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $article = Article::findOrFail($id);
        $data = $this->validated($request, false);

        DB::transaction(function () use ($article, $data, $request) {
            $article->title = $data['title'];
            $article->content = ArticleHtml::clean($data['content']);
            $article->blogcategory_id = $data['blogcategory_id'];
            $article->author_id = $data['author_id'];
            if ($request->hasFile('thumb')) {
                $article->thumb = $this->saveThumb($request);
            }
            // The address (url) is kept on purpose: changing it would break links and Google.
            $article->save();
            $article->blogtags()->sync($data['tags'] ?? []);
        });

        return response()->json(['data' => $this->present($article->fresh(['blogcategory', 'author', 'blogtags']), true)]);
    }

    public function destroy(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $article = Article::findOrFail($id);
        DB::transaction(function () use ($article) {
            $article->blogtags()->detach();
            $article->delete();
        });

        return response()->json(null, 204);
    }

    private function validated(Request $request, bool $creating): array
    {
        return $request->validate([
            'title' => 'required|string|min:5|max:200',
            'content' => 'required|string|min:20',
            'thumb' => ($creating ? 'required' : 'nullable') . '|file|mimes:jpg,jpeg,png,webp|max:10240',
            'blogcategory_id' => 'required|integer|exists:blogcategories,id',
            'author_id' => 'required|integer|exists:authors,id',
            'tags' => 'nullable|array',
            'tags.*' => 'integer|exists:blogtags,id',
        ]);
    }

    /** Cover photo: 800 px wide WebP on Spaces (storage/blog/...), path saved as /blog/<file>. */
    private function saveThumb(Request $request): string
    {
        $image = (new ImageManager(new Driver()))->read($request->file('thumb')->getRealPath());
        $image->scaleDown(width: 800);
        $name = 'blog-' . Str::random(24) . '.webp';
        Storage::disk('spaces')->put('storage/blog/' . $name, (string) $image->encode(new WebpEncoder(quality: 80)), 'public');
        return '/blog/' . $name;
    }

    private function uniqueUrl(string $title): string
    {
        $base = trim(preg_replace('/-+/', '-', preg_replace('/[^a-z0-9\p{L}]+/u', '-', mb_strtolower($title, 'UTF-8'))), '-') ?: 'article';
        do {
            $url = $base . '-' . random_int(1000, 9999);
        } while (Article::where('url', $url)->exists());
        return $url;
    }
}

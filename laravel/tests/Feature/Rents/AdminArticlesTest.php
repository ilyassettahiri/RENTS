<?php

namespace Tests\Feature\Rents;

use App\Models\Article;
use App\Models\Author;
use App\Models\Blogcategory;
use App\Models\Blogtag;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Blog articles written from the admin dashboard (admin.rents.ma). */
class AdminArticlesTest extends RentsTestCase
{
    private Blogcategory $category;
    private Author $author;
    private Blogtag $tag;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('spaces');
        $this->category = Blogcategory::create(['name' => 'Test category ' . uniqid()]);
        $this->author = Author::create(['name' => 'Test author ' . uniqid()]);
        $this->tag = Blogtag::create(['name' => 'testtag' . uniqid()]);
    }

    /** Multipart request (the cover photo is a file). */
    private function send(string $method, string $uri, array $data, $user)
    {
        \Illuminate\Database\Eloquent\Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        if ($user) {
            \Laravel\Sanctum\Sanctum::actingAs($user, ['*']);
        }
        return $this->call($method, '/api/v2/' . $uri, $data, [], array_filter($data, fn ($v) => $v instanceof UploadedFile), ['HTTP_ACCEPT' => 'application/json']);
    }

    private function article(array $override = []): array
    {
        return array_merge([
            'title' => 'Best surf spots near Taghazout',
            'content' => '<h2>Anchor Point</h2><p onclick="steal()">A right-hand point break.</p><script>alert(1)</script><a href="javascript:x()">bad</a>',
            'thumb' => UploadedFile::fake()->image('cover.jpg', 1600, 900),
            'blogcategory_id' => $this->category->id,
            'author_id' => $this->author->id,
            'tags' => [$this->tag->id],
        ], $override);
    }

    public function test_only_super_admins_manage_articles(): void
    {
        $seller = $this->makeUser('seller');
        $this->api('GET', 'admin/articles')->assertUnauthorized();
        $this->api('GET', 'admin/articles', [], $seller)->assertForbidden();
        $this->send('POST', 'admin/articles', $this->article(), $seller)->assertForbidden();
        $this->assertSame(0, Article::where('title', 'Best surf spots near Taghazout')->count());
    }

    public function test_an_article_is_created_cleaned_and_published_on_the_blog(): void
    {
        $admin = $this->makeUser('super-admin');

        $response = $this->send('POST', 'admin/articles', $this->article(), $admin)->assertCreated();
        $id = $response->json('data.id');
        $article = Article::with('blogtags')->findOrFail($id);

        $this->assertStringStartsWith('best-surf-spots-near-taghazout-', $article->url);
        $this->assertStringStartsWith('/blog/blog-', $article->thumb);
        Storage::disk('spaces')->assertExists('storage' . $article->thumb);
        $this->assertSame([$this->tag->id], $article->blogtags->pluck('id')->all());
        $this->assertSame(1, (int) $article->blog_id);

        $this->assertStringContainsString('<h2>Anchor Point</h2>', $article->content);
        $this->assertStringNotContainsString('<script', $article->content);
        $this->assertStringNotContainsString('onclick', $article->content);
        $this->assertStringNotContainsString('javascript:', $article->content);

        $this->api('GET', 'blogfetsh')->assertOk()->assertSee('Best surf spots near Taghazout');
    }

    public function test_editing_keeps_the_address_and_the_photo_unless_replaced(): void
    {
        $admin = $this->makeUser('super-admin');
        $id = $this->send('POST', 'admin/articles', $this->article(), $admin)->json('data.id');
        $before = Article::findOrFail($id);
        $otherTag = Blogtag::create(['name' => 'othertag' . uniqid()]);

        $this->send('POST', "admin/articles/{$id}", [
            'title' => 'Best surf spots near Taghazout (2027 update)',
            'content' => '<p>Updated guide with more spots.</p>',
            'blogcategory_id' => $this->category->id,
            'author_id' => $this->author->id,
            'tags' => [$otherTag->id],
        ], $admin)->assertOk();

        $after = Article::with('blogtags')->findOrFail($id);
        $this->assertSame('Best surf spots near Taghazout (2027 update)', $after->title);
        $this->assertSame($before->url, $after->url, 'address unchanged (links and Google)');
        $this->assertSame($before->thumb, $after->thumb, 'photo kept when none is sent');
        $this->assertSame([$otherTag->id], $after->blogtags->pluck('id')->all());

        $this->send('POST', "admin/articles/{$id}", $this->article(['thumb' => UploadedFile::fake()->image('new.png', 1200, 800)]), $admin)->assertOk();
        $this->assertNotSame($before->thumb, Article::findOrFail($id)->thumb);
    }

    public function test_validation(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->send('POST', 'admin/articles', $this->article(['thumb' => null]), $admin)->assertStatus(422);
        $this->send('POST', 'admin/articles', $this->article(['blogcategory_id' => 999999999]), $admin)->assertStatus(422);
        $this->send('POST', 'admin/articles', $this->article(['thumb' => UploadedFile::fake()->create('cover.svg', 10, 'image/svg+xml')]), $admin)->assertStatus(422);
    }

    public function test_an_article_can_be_deleted(): void
    {
        $admin = $this->makeUser('super-admin');
        $id = $this->send('POST', 'admin/articles', $this->article(), $admin)->json('data.id');

        $this->api('DELETE', "admin/articles/{$id}", [], $admin)->assertNoContent();

        $this->assertNull(Article::find($id));
        $this->assertSame(0, DB::table('article_tag')->where('article_id', $id)->count());
    }

    public function test_the_list_gives_the_form_options(): void
    {
        $admin = $this->makeUser('super-admin');
        $meta = $this->api('GET', 'admin/articles', [], $admin)->assertOk()->json('meta');

        $this->assertContains($this->category->name, collect($meta['categories'])->pluck('name'));
        $this->assertContains($this->author->name, collect($meta['authors'])->pluck('name'));
        $this->assertContains($this->tag->name, collect($meta['tags'])->pluck('name'));
    }

    public function test_cms_content_routes_are_for_super_admins_only(): void
    {
        $customer = $this->makeUser('customer');
        foreach (['blogs/category', 'blogs/tag', 'blogs/author', 'blogs/policypage', 'blogs/generaleinfo', 'blogs/about'] as $uri) {
            $this->api('POST', $uri, ['name' => 'Spam'], $customer)->assertForbidden();
        }
        $this->assertSame(0, Blogtag::where('name', 'Spam')->count());
    }
}

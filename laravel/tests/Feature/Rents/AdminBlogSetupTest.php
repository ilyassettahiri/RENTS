<?php

namespace Tests\Feature\Rents;

use App\Models\Article;
use App\Models\Author;
use App\Models\Blogcategory;
use App\Models\Blogtag;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** admin.rents.ma > Blog setup: blog categories, authors and tags. */
class AdminBlogSetupTest extends RentsTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('spaces');
    }

    private function send(string $method, string $uri, array $data, $user)
    {
        \Illuminate\Database\Eloquent\Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        if ($user) {
            \Laravel\Sanctum\Sanctum::actingAs($user, ['*']);
        }
        return $this->call($method, '/api/v2/' . $uri, $data, [], array_filter($data, fn ($v) => $v instanceof UploadedFile), ['HTTP_ACCEPT' => 'application/json']);
    }

    public function test_only_super_admins(): void
    {
        $seller = $this->makeUser('seller');
        $this->api('GET', 'admin/blog-setup')->assertUnauthorized();
        $this->api('GET', 'admin/blog-setup', [], $seller)->assertForbidden();
        $this->send('POST', 'admin/blog-setup/tags', ['name' => 'Setup forbidden tag'], $seller)->assertForbidden();
        $this->assertFalse(Blogtag::where('name', 'Setup forbidden tag')->exists());
        $this->api('GET', 'admin/blog-setup/nonsense', [], $this->makeUser('super-admin'))->assertNotFound();
    }

    public function test_add_and_change_an_author_with_a_photo(): void
    {
        $admin = $this->makeUser('super-admin');
        $res = $this->send('POST', 'admin/blog-setup/authors', [
            'name' => 'Setup Author ' . uniqid(), 'bio' => '<b>Surf</b> writer', 'image' => UploadedFile::fake()->image('me.jpg', 600, 600),
        ], $admin)->assertCreated();

        $author = Author::latest('id')->first();
        $this->assertSame('Surf writer', $author->bio, 'no HTML kept');
        $this->assertStringEndsWith('.webp', $author->picture);
        Storage::disk('spaces')->assertExists('storage/authorimg/' . $author->picture);
        $this->assertSame('authorimg/' . $author->picture, collect($res->json('data.authors'))->firstWhere('id', (string) $author->id)['image']);

        $old = $author->picture;
        $this->send('POST', "admin/blog-setup/authors/{$author->id}", ['name' => 'Setup Author Renamed ' . uniqid()], $admin)->assertOk();
        $this->assertSame($old, $author->fresh()->picture, 'photo kept when none is sent');
        $this->assertStringStartsWith('Setup Author Renamed', $author->fresh()->name);
    }

    public function test_add_a_category_and_a_tag(): void
    {
        $admin = $this->makeUser('super-admin');
        $name = 'Setup Category ' . uniqid();
        $this->send('POST', 'admin/blog-setup/categories', ['name' => $name, 'image' => UploadedFile::fake()->image('c.png', 900, 500)], $admin)->assertCreated();
        $category = Blogcategory::where('name', $name)->first();
        Storage::disk('spaces')->assertExists('storage/blogcategoryimg/' . $category->thumb);

        $this->send('POST', 'admin/blog-setup/tags', ['name' => 'Setup tag ' . uniqid()], $admin)->assertCreated();
        $this->send('POST', 'admin/blog-setup/tags', ['name' => $name], $admin)->assertCreated(); // same name, other table: fine
    }

    public function test_names_are_unique_and_required(): void
    {
        $admin = $this->makeUser('super-admin');
        $tag = Blogtag::create(['name' => 'Setup unique ' . uniqid()]);
        $other = Blogtag::create(['name' => 'Setup other ' . uniqid()]);

        $this->send('POST', 'admin/blog-setup/tags', ['name' => $tag->name], $admin)->assertStatus(422);
        $this->send('POST', 'admin/blog-setup/tags', ['name' => ''], $admin)->assertStatus(422);
        $this->send('POST', "admin/blog-setup/tags/{$other->id}", ['name' => $tag->name], $admin)->assertStatus(422);
        $this->send('POST', "admin/blog-setup/tags/{$tag->id}", ['name' => $tag->name], $admin)->assertOk(); // its own name
        $this->send('POST', 'admin/blog-setup/authors', ['name' => 'Setup bad file ' . uniqid(), 'image' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')], $admin)->assertStatus(422);
    }

    public function test_items_used_by_an_article_cannot_be_deleted(): void
    {
        $admin = $this->makeUser('super-admin');
        $category = Blogcategory::create(['name' => 'Setup used ' . uniqid()]);
        $author = Author::create(['name' => 'Setup used ' . uniqid()]);
        $tag = Blogtag::create(['name' => 'Setup used ' . uniqid()]);
        $article = Article::create(['title' => 'Setup test article', 'url' => 'setup-test-' . uniqid(), 'content' => '<p>x</p>', 'thumb' => '/blog/x.webp', 'blog_id' => 1, 'blogcategory_id' => $category->id, 'author_id' => $author->id]);
        $article->blogtags()->attach($tag->id);

        foreach (['categories' => $category, 'authors' => $author, 'tags' => $tag] as $kind => $item) {
            $this->api('DELETE', "admin/blog-setup/{$kind}/{$item->id}", [], $admin)->assertStatus(422);
        }
        $this->assertTrue(Blogtag::whereKey($tag->id)->exists());

        $unused = Blogtag::create(['name' => 'Setup unused ' . uniqid()]);
        $this->api('DELETE', "admin/blog-setup/tags/{$unused->id}", [], $admin)->assertOk();
        $this->assertFalse(Blogtag::whereKey($unused->id)->exists());
        $this->api('DELETE', 'admin/blog-setup/tags/999999999', [], $admin)->assertNotFound();

        $counts = $this->api('GET', 'admin/blog-setup', [], $admin)->json('data');
        $this->assertSame(1, collect($counts['categories'])->firstWhere('id', (string) $category->id)['articles']);
        $this->assertSame(1, collect($counts['tags'])->firstWhere('id', (string) $tag->id)['articles']);
    }
}

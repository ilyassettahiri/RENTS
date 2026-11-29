<?php

namespace Tests\Feature\Rents;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * POST uploads/listings (listing photos from the store app): photos only. The old rule checked a
 * field the store app never sends, so HTML/SVG pages with scripts were stored in the public folder.
 */
class ListingUploadSecurityTest extends RentsTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    /** A real file whose type is detected from its content (not from its name). */
    private function realFile(string $content, string $name): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'upl');
        file_put_contents($path, $content);
        return new UploadedFile($path, $name, null, null, true);
    }

    private function upload(array $files)
    {
        \Illuminate\Database\Eloquent\Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        \Laravel\Sanctum\Sanctum::actingAs($this->makeUser('seller'), ['*']);
        return $this->call('POST', '/api/v2/uploads/listings', ['selectedCategory' => 'motorcycles', 'city' => 'agadir'], [], ['attachment' => $files], ['HTTP_ACCEPT' => 'application/json']);
    }

    public function test_photos_are_accepted(): void
    {
        $res = $this->upload([
            UploadedFile::fake()->image('a.jpg', 800, 600),
            UploadedFile::fake()->image('b.png', 800, 600),
            UploadedFile::fake()->image('c.webp', 800, 600),
        ])->assertCreated();

        $this->assertCount(3, $res->json('imagePathslarge'));
        $this->assertCount(3, Storage::disk('public')->allFiles());
        $this->assertNotNull($res->json('thumb'));
    }

    public function test_pages_scripts_and_other_files_are_refused(): void
    {
        foreach ([
            ["<html><body><script>alert(1)</script></body></html>", 'photo.jpg'],
            ['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', 'photo.svg'],
            ["<?php echo 'x'; ?>", 'photo.jpg'],
            ['just some text', 'notes.txt'],
        ] as [$content, $name]) {
            $this->upload([$this->realFile($content, $name)])->assertStatus(422);
        }
        // One bad file in a batch refuses the whole batch
        $this->upload([UploadedFile::fake()->image('ok.jpg'), $this->realFile('<html></html>', 'x.jpg')])->assertStatus(422);

        $this->assertSame([], Storage::disk('public')->allFiles(), 'nothing stored');
    }

    public function test_limits(): void
    {
        $this->upload([])->assertStatus(422);
        $this->upload([UploadedFile::fake()->image('big.jpg')->size(10241)])->assertStatus(422);
        $this->upload(array_map(fn ($i) => UploadedFile::fake()->image("p$i.jpg", 10, 10), range(1, 31)))->assertStatus(422);
        $this->assertSame([], Storage::disk('public')->allFiles());

        $this->app['auth']->forgetGuards();
        $this->call('POST', '/api/v2/uploads/listings', [], [], [], ['HTTP_ACCEPT' => 'application/json'])->assertUnauthorized();
    }
}

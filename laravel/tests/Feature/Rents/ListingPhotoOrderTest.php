<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use Illuminate\Support\Facades\DB;

/**
 * Photo order on the edit listing page (2026-12-02): the seller reorders the photos and the
 * first one is the cover (listings.picture = its small version). Without `imageOrder` the old
 * behaviour stays: newly uploaded photos first, then the kept ones.
 */
class ListingPhotoOrderTest extends RentsTestCase
{
    private function photos(Listing $listing, array $names): void
    {
        foreach ($names as $name) {
            DB::table('listingsimgs')->insert([
                'listing_id' => $listing->id,
                'picture' => "motorcycles/{$name}.webp",
                'picturesmall' => "motorcycles/{$name}small.webp",
                'picturesxlarge' => "motorcycles/{$name}xl.webp",
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function order(Listing $listing): array
    {
        return DB::table('listingsimgs')->where('listing_id', $listing->id)->orderBy('id')->pluck('picture')
            ->map(fn ($p) => basename($p, '.webp'))->all();
    }

    private function body(Listing $listing, array $extra): array
    {
        return ['type' => 'listings', 'attributes' => array_merge([
            'category' => 'motorcycles',
            'title' => $listing->title,
            'description' => 'A scooter with a surf rack.',
            'city' => 'tamraght',
            'price' => 100,
            'per' => 'Day',
            'currency' => 'MAD',
            'motos' => ['brand' => 'Test'],
            'oldimagePathslarge' => ['motorcycles/a.webp', 'motorcycles/b.webp', 'motorcycles/c.webp'],
        ], $extra)];
    }

    public function test_seller_reorders_existing_photos_and_the_first_is_the_cover(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller), ['listable_type' => 'App\\Models\\Moto']);
        $this->photos($listing, ['a', 'b', 'c']);

        $this->api('PATCH', "listings/{$listing->id}", $this->body($listing, [
            'imageOrder' => ['motorcycles/c.webp', 'motorcycles/a.webp', 'motorcycles/b.webp'],
        ]), $seller)->assertSuccessful();

        $this->assertSame(['c', 'a', 'b'], $this->order($listing));
        $this->assertSame('motorcycles/csmall.webp', DB::table('listings')->where('id', $listing->id)->value('picture'));
    }

    public function test_a_new_photo_goes_where_the_seller_put_it(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller), ['listable_type' => 'App\\Models\\Moto']);
        $this->photos($listing, ['a', 'b', 'c']);

        $this->api('PATCH', "listings/{$listing->id}", $this->body($listing, [
            // what the upload endpoint returned for the new photo
            'imagePathslarge' => ['motorcycles/n.webp'],
            'imagePathssmall' => ['motorcycles/nsmall.webp'],
            'imagePathsxlarge' => ['motorcycles/nxl.webp'],
            'imageOrder' => ['motorcycles/a.webp', 'motorcycles/n.webp', 'motorcycles/b.webp', 'motorcycles/c.webp'],
        ]), $seller)->assertSuccessful();

        $this->assertSame(['a', 'n', 'b', 'c'], $this->order($listing));
        $this->assertSame('motorcycles/asmall.webp', DB::table('listings')->where('id', $listing->id)->value('picture'));
        $this->assertSame('motorcycles/nsmall.webp', DB::table('listingsimgs')->where('listing_id', $listing->id)
            ->where('picture', 'motorcycles/n.webp')->value('picturesmall'));
    }

    public function test_without_an_order_new_photos_still_come_first(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller), ['listable_type' => 'App\\Models\\Moto']);
        $this->photos($listing, ['a', 'b', 'c']);

        $this->api('PATCH', "listings/{$listing->id}", $this->body($listing, [
            'imagePathslarge' => ['motorcycles/n.webp'],
            'imagePathssmall' => ['motorcycles/nsmall.webp'],
            'imagePathsxlarge' => ['motorcycles/nxl.webp'],
        ]), $seller)->assertSuccessful();

        $this->assertSame(['n', 'a', 'b', 'c'], $this->order($listing));
    }
}

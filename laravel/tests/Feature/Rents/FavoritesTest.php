<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;
use Illuminate\Support\Facades\DB;

/**
 * Favourites (launch check, 2026-11-30): only signed-in travellers can add or remove one; the
 * Wishlist lists only what is online, and an offline favourite comes back when it is online again.
 */
class FavoritesTest extends RentsTestCase
{
    public function test_guests_cannot_add_or_read_favorites(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $store = $this->makeStore($this->makeUser('seller'));

        $this->api('POST', "favorite/{$listing->category}/{$listing->id}")->assertUnauthorized();
        $this->api('POST', "favoritestore/{$store->id}")->assertUnauthorized();
        $this->api('GET', 'favorites')->assertUnauthorized();
        $this->assertSame(0, DB::table('favorites')->where('listing_id', $listing->id)->count());
    }

    public function test_a_traveller_adds_lists_and_removes_a_favorite(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $traveller = $this->makeUser('customer');

        $this->api('POST', "favorite/{$listing->category}/{$listing->id}", [], $traveller)->assertOk()->assertJson(['favorite' => true]);
        $this->api('GET', 'favorites', [], $traveller)->assertOk()
            ->assertJsonPath('favorites', [$listing->id])
            ->assertJsonPath('data.0.attributes.is_favorited', true);

        $this->api('POST', "favorite/{$listing->category}/{$listing->id}", [], $traveller)->assertOk()->assertJson(['favorite' => false]);
        $this->api('GET', 'favorites', [], $traveller)->assertOk()->assertJsonPath('favorites', []);

        // Someone else's favourites are not mixed in
        $this->api('POST', "favorite/{$listing->category}/{$listing->id}", [], $this->makeUser('customer'))->assertOk();
        $this->api('GET', 'favorites', [], $traveller)->assertJsonPath('favorites', []);
    }

    public function test_the_wishlist_hides_offline_listings_and_shows_them_again_when_back(): void
    {
        $traveller = $this->makeUser('customer');
        $okStore = $this->makeStore($this->makeUser('seller'));
        $online = $this->makeListing($okStore);
        $paused = $this->makeListing($okStore);
        $suspendedStore = $this->makeStore($this->makeUser('seller'));
        $ofSuspended = $this->makeListing($suspendedStore);
        foreach ([$online, $paused, $ofSuspended] as $l) {
            $this->api('POST', "favorite/{$l->category}/{$l->id}", [], $traveller)->assertJson(['favorite' => true]);
        }

        DB::table('listings')->where('id', $paused->id)->update(['status' => 'inactive']);
        DB::table('onlinestores')->where('id', $suspendedStore->id)->update(['admin_status' => Onlinestore::SUSPENDED]);

        $response = $this->api('GET', 'favorites', [], $traveller)->assertOk();
        $this->assertSame([$online->id], $response->json('favorites'));
        $this->assertCount(1, $response->json('data'));
        $this->assertSame(3, DB::table('favorites')->where('user_id', $traveller->id)->count()); // kept

        DB::table('onlinestores')->where('id', $suspendedStore->id)->update(['admin_status' => Onlinestore::APPROVED]);
        $ids = $this->api('GET', 'favorites', [], $traveller)->json('favorites');
        sort($ids);
        $this->assertSame([$online->id, $ofSuspended->id], $ids);
    }

    public function test_favorite_stores_hide_suspended_companies(): void
    {
        $traveller = $this->makeUser('customer');
        $store = $this->makeStore($this->makeUser('seller'));
        $this->api('POST', "favoritestore/{$store->id}", [], $traveller)->assertJson(['favorite' => true]);
        $this->api('GET', 'favoritestores', [], $traveller)->assertJsonPath('favorites', [$store->id]);

        DB::table('onlinestores')->where('id', $store->id)->update(['admin_status' => Onlinestore::SUSPENDED]);
        $this->api('GET', 'favoritestores', [], $traveller)->assertOk()->assertJsonPath('favorites', [])->assertJsonCount(0, 'data');
    }
}

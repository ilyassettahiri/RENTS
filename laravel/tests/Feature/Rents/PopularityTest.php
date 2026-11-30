<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Ranking by favourites (2026-11-30): the home page's "Most saved by travellers", the home grid
 * and the stores directory put what travellers save most first. Only verified travellers count;
 * company accounts and the company's own account never do.
 */
class PopularityTest extends RentsTestCase
{
    private function traveller(): \App\Models\User
    {
        return $this->makeUser('customer', ['email_verified_at' => now()]);
    }

    private function save($listing, int $times): void
    {
        for ($i = 0; $i < $times; $i++) {
            $this->api('POST', "favorite/{$listing->category}/{$listing->id}", [], $this->traveller())->assertJson(['favorite' => true]);
        }
    }

    private function home(): array
    {
        Cache::flush(); // guest home data is cached 60 s
        return $this->api('GET', 'home')->assertOk()->json();
    }

    public function test_most_saved_listings_come_first_and_only_real_travellers_count(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $listings = collect(range(1, 5))->map(fn () => $this->makeListing($store, ['category' => 'motorcycles']));
        [$a, $b, $c, $d, $e] = $listings->all();

        $this->save($a, 2);
        $this->save($b, 4);
        $this->save($c, 3);
        $this->save($d, 2);
        $this->save($e, 1); // below the minimum of 2

        // Saves that must not count
        foreach ([
            $this->makeUser('customer'),          // email not verified
            $this->makeUser('seller', ['email_verified_at' => now()]), // another company
            $seller,                              // the listing's own company
        ] as $user) {
            $this->api('POST', "favorite/{$e->category}/{$e->id}", [], $user)->assertJson(['favorite' => true]);
        }

        $home = $this->home();
        $popular = collect($home['popular'])->pluck('id')->all();
        $this->assertSame([$b->id, $c->id], array_slice($popular, 0, 2));
        $this->assertNotContains($e->id, $popular, 'one real save plus fake ones must not make it popular');
        $this->assertSame(4, collect($home['popular'])->firstWhere('id', $b->id)['attributes']['saves']);

        // The home grid puts the most saved first too
        $grid = collect($home['data'])->pluck('id')->all();
        $this->assertSame($b->id, $grid[0]);
        $this->assertSame($c->id, $grid[1]);
    }

    public function test_category_pages_list_the_most_saved_first_with_their_save_count(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $older = $this->makeListing($store, ['category' => 'motorcycles', 'city' => 'Tamraght', 'created_at' => now()->subMonth()]);
        $newer = $this->makeListing($store, ['category' => 'motorcycles', 'city' => 'Tamraght']);
        $this->save($older, 2);

        foreach (['morocco', 'tamraght'] as $city) {
            Cache::flush();
            $data = collect($this->api('GET', "search/{$city}/motorcycles?page=1")->assertOk()->json('data'));
            $ids = $data->pluck('id')->map(fn ($id) => (int) $id)->all();
            $this->assertLessThan(array_search($newer->id, $ids), array_search($older->id, $ids), "{$city}: most saved first");
            $this->assertSame(2, $data->first(fn ($l) => (int) $l['id'] === $older->id)['attributes']['saves']);
        }
    }

    public function test_activities_tours_and_services_list_the_most_saved_first(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        foreach (['activities' => ['activitie/search', 'searchactivitie/tamraght'], 'tours' => ['tour/search', 'searchtour/tamraght'], 'services' => ['service/search', 'searchservice/tamraght']] as $category => $endpoints) {
            $older = $this->makeListing($store, ['category' => $category, 'city' => 'Tamraght', 'created_at' => now()->subMonth()]);
            $newer = $this->makeListing($store, ['category' => $category, 'city' => 'Tamraght']);
            $this->save($older, 2);
            foreach ($endpoints as $endpoint) {
                Cache::flush();
                $data = collect($this->api('GET', "{$endpoint}?page=1")->assertOk()->json('data'));
                $ids = $data->pluck('id')->map(fn ($id) => (int) $id)->all();
                $this->assertLessThan(array_search($newer->id, $ids), array_search($older->id, $ids), "{$endpoint}: most saved first");
                $this->assertSame(2, $data->first(fn ($l) => (int) $l['id'] === $older->id)['attributes']['saves']);
            }
        }
    }

    public function test_city_pages_list_the_most_saved_first(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $older = $this->makeListing($store, ['category' => 'cars', 'city' => 'Tamraght', 'created_at' => now()->subMonth()]);
        $newer = $this->makeListing($store, ['category' => 'motorcycles', 'city' => 'Tamraght']);
        $this->save($older, 2);

        $data = collect($this->api('GET', 'search/Tamraght?page=1')->assertOk()->json('data'));
        $ids = $data->pluck('id')->map(fn ($id) => (int) $id)->all();
        $this->assertLessThan(array_search($newer->id, $ids), array_search($older->id, $ids));
        $this->assertSame(2, $data->first(fn ($l) => (int) $l['id'] === $older->id)['attributes']['saves']);
    }

    public function test_listing_pages_show_how_many_travellers_saved_them(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $listing = $this->makeListing($store, ['category' => 'motorcycles']);
        $activity = $this->makeListing($store, ['category' => 'activities']);
        $this->save($listing, 3);
        $this->save($activity, 2);
        // Not counted: unverified traveller, the listing's own company
        foreach ([$this->makeUser('customer'), $seller] as $user) {
            $this->api('POST', "favorite/{$listing->category}/{$listing->id}", [], $user)->assertJson(['favorite' => true]);
        }

        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->assertJsonPath('data.attributes.saves', 3);
        $this->api('GET', "activities/{$activity->url}")->assertOk()->assertJsonPath('data.attributes.saves', 2);
    }

    public function test_an_offline_listing_is_not_featured(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store, ['category' => 'motorcycles']);
        $this->save($listing, 3);
        $this->assertContains($listing->id, collect($this->home()['popular'])->pluck('id')->all());

        DB::table('onlinestores')->where('id', $store->id)->update(['admin_status' => Onlinestore::SUSPENDED]);
        $this->assertNotContains($listing->id, collect($this->home()['popular'])->pluck('id')->all());
    }

    public function test_the_stores_directory_lists_the_most_saved_company_first(): void
    {
        $older = $this->makeStore($this->makeUser('seller'), ['created_at' => now()->subYear()]);
        $newer = $this->makeStore($this->makeUser('seller'));
        foreach (range(1, 2) as $i) {
            $this->api('POST', "favoritestore/{$older->id}", [], $this->traveller())->assertJson(['favorite' => true]);
        }

        Cache::flush();
        $data = collect($this->api('GET', 'business')->assertOk()->json('data'));
        $ids = $data->pluck('id')->map(fn ($id) => (int) $id)->all();
        $this->assertLessThan(array_search($newer->id, $ids), array_search($older->id, $ids));
        // The site sorts the directory by this number ("Most saved", the default)
        $this->assertSame(2, $data->first(fn ($s) => (int) $s['id'] === $older->id)['attributes']['saves']);

        // The stores page loads its first page from the search endpoint: same order
        $search = collect($this->api('GET', 'business/search?page=1')->assertOk()->json('data'));
        $ids = $search->pluck('id')->map(fn ($id) => (int) $id)->all();
        $this->assertLessThan(array_search($newer->id, $ids), array_search($older->id, $ids));
        $this->assertSame(2, $search->first(fn ($s) => (int) $s['id'] === $older->id)['attributes']['saves']);
    }
}

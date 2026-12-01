<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\Cache;

/**
 * List pages show 3 listings per row on the website, so the API sends 18 per page (6 full rows).
 * It was 16: a full page ended with one card alone on the last row.
 */
class ListPageSizeTest extends RentsTestCase
{
    public function test_category_pages_send_18_listings_per_page(): void
    {
        $city = 'pagesizecity' . strtolower(\Illuminate\Support\Str::random(5));
        $store = $this->makeStore($this->makeUser('seller'));
        foreach (range(1, 20) as $i) {
            $this->makeListing($store, ['category' => 'motorcycles', 'city' => $city]);
        }
        Cache::flush();

        $first = $this->api('GET', "search/{$city}/motorcycles?page=1")->assertOk();
        $this->assertCount(18, $first->json('data'));
        $this->assertSame(18, $first->json('pagination.perPage'));
        $this->assertSame(2, $first->json('pagination.lastPage'));

        $second = $this->api('GET', "search/{$city}/motorcycles?page=2")->assertOk();
        $this->assertCount(2, $second->json('data'));
    }
}

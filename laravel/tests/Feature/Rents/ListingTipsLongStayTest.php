<?php

namespace Tests\Feature\Rents;

/** The listing tips point out weekly / monthly rates written in the text but not set as prices. */
class ListingTipsLongStayTest extends RentsTestCase
{
    private function issuesFor($seller, $listing): array
    {
        $rows = collect($this->api('GET', 'seller-listings/tips', [], $seller)->assertOk()->json('data'));

        return $rows->firstWhere('id', (string) $listing->id)['issues'] ?? [];
    }

    public function test_rates_in_the_text_without_prices_get_a_tip(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $monthly = $this->makeListing($store, ['title' => 'Monthly surf scooter rental in Tamraght', 'per' => 'Day']);
        $french = $this->makeListing($store, ['title' => 'Scooter à Tamraght', 'description' => 'Tarif au mois : 2500 DH', 'per' => 'Day']);
        $set = $this->makeListing($store, ['title' => 'Monthly surf scooter rental in Tamraght', 'per' => 'Day', 'monthly_price' => 80]);
        $plain = $this->makeListing($store, ['title' => 'Surf scooter rental in Tamraght', 'per' => 'Day']);
        $tour = $this->makeListing($store, ['title' => 'Weekly sandboarding tour', 'per' => 'Tour']);

        $this->assertContains('long_stay_in_text', $this->issuesFor($seller, $monthly));
        $this->assertContains('long_stay_in_text', $this->issuesFor($seller, $french));
        $this->assertNotContains('long_stay_in_text', $this->issuesFor($seller, $set));
        $this->assertNotContains('long_stay_in_text', $this->issuesFor($seller, $plain));
        $this->assertNotContains('long_stay_in_text', $this->issuesFor($seller, $tour));
    }
}

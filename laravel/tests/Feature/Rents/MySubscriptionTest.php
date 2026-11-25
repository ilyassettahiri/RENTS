<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;

/** GET my-subscription: a company sees its own subscription and payments, nobody else's. */
class MySubscriptionTest extends RentsTestCase
{
    public function test_a_company_sees_its_subscription_and_payments(): void
    {
        $admin = $this->makeUser('super-admin');
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company);
        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'method' => 'bank_transfer', 'reference' => 'TEST-MYSUB-1', 'months' => 1], $admin)->assertCreated();

        $a = $this->api('GET', 'my-subscription', [], $company)->assertOk()->json('data.attributes');

        $this->assertSame('active', $a['subscription_status']);
        $this->assertSame(200, $a['price']);
        $this->assertTrue($a['listings_visible']);
        $this->assertNotEmpty($a['payment_instructions']);
        $this->assertCount(1, $a['payments']);
        $this->assertSame('TEST-MYSUB-1', $a['payments'][0]['reference']);
        $this->assertTrue(\Illuminate\Support\Carbon::parse($a['subscription_ends_at'])->isSameDay($this->store($store)->subscription_ends_at));
    }

    public function test_it_reports_hidden_listings_when_unpaid(): void
    {
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company);
        $this->travelTo($store->subscription_ends_at->copy()->addDays(10));

        $a = $this->api('GET', 'my-subscription', [], $company)->assertOk()->json('data.attributes');

        $this->assertSame('hidden', $a['stage']);
        $this->assertFalse($a['listings_visible']);
    }

    public function test_a_free_store_has_nothing_to_pay(): void
    {
        $owner = $this->makeUser('seller');
        $this->makeStore($owner, ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);

        $a = $this->api('GET', 'my-subscription', [], $owner)->assertOk()->json('data.attributes');

        $this->assertSame('free', $a['subscription_status']);
        $this->assertNull($a['price']);
        $this->assertNull($a['payment_instructions']);
        $this->assertTrue($a['listings_visible']);
    }

    public function test_only_the_own_store_and_only_when_signed_in(): void
    {
        $admin = $this->makeUser('super-admin');
        $other = $this->makeUser('seller');
        $otherStore = $this->makeStore($other);
        $this->api('POST', "admin/stores/{$otherStore->id}/payments", ['amount' => 200, 'method' => 'cash', 'reference' => 'TEST-OTHER-9', 'months' => 1], $admin)->assertCreated();
        $company = $this->makeUser('seller');
        $this->makeStore($company);

        $response = $this->api('GET', 'my-subscription', [], $company)->assertOk();
        $this->assertStringNotContainsString('TEST-OTHER-9', $response->getContent());

        $this->api('GET', 'my-subscription')->assertUnauthorized();
        $this->api('GET', 'my-subscription', [], $this->makeUser('customer'))->assertNotFound();
    }
}

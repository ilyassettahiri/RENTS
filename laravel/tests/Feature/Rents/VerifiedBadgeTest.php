<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;

/** Public pages say whether the company is verified (documents checked by rents.ma). */
class VerifiedBadgeTest extends RentsTestCase
{
    public function test_verified_and_unverified_companies(): void
    {
        $plain = $this->makeStore($this->makeUser('seller'));
        $verified = $this->makeVerified($this->makeStore($this->makeUser('seller')));
        $owner = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);

        $this->api('GET', "stores/{$plain->url}")->assertOk()->assertJsonPath('data.attributes.verified', false);
        $this->api('GET', "stores/{$verified->url}")->assertOk()->assertJsonPath('data.attributes.verified', true);
        $this->api('GET', "stores/{$owner->url}")->assertOk()->assertJsonPath('data.attributes.verified', true);

        $listing = $this->makeListing($verified);
        $this->assertTrue($this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->json('data.attributes.seller.verified'));
        $other = $this->makeListing($plain);
        $this->assertFalse($this->api('GET', "listings/{$other->category}/{$other->url}")->assertOk()->json('data.attributes.seller.verified'));

        $tour = $this->makeListing($verified, ['category' => 'tours', 'url' => 'badge-tour-' . uniqid()]);
        $this->assertTrue($this->api('GET', "tours/{$tour->url}")->assertOk()->json('data.attributes.seller.verified'));
    }

    /** The checkout says who the customer books with, and whether the company is verified. */
    public function test_checkout_shows_the_company_and_its_badge(): void
    {
        $verified = $this->makeVerified($this->makeStore($this->makeUser('seller'), ['name' => 'Checkout Verified Co']));
        $plain = $this->makeStore($this->makeUser('seller'), ['name' => 'Checkout Plain Co']);

        $a = $this->makeListing($verified);
        $this->api('GET', "checkoutdetails/{$a->category}/{$a->url}")->assertOk()
            ->assertJsonPath('data.attributes.seller.name', 'Checkout Verified Co')
            ->assertJsonPath('data.attributes.seller.url', $verified->url)
            ->assertJsonPath('data.attributes.seller.verified', true);

        $b = $this->makeListing($plain);
        $seller = $this->api('GET', "checkoutdetails/{$b->category}/{$b->url}")->assertOk()->json('data.attributes.seller');
        $this->assertSame('Checkout Plain Co', $seller['name']);
        $this->assertFalse($seller['verified']);
        // public data only
        $this->assertSame(['name', 'url', 'verified'], array_keys($seller));
    }

    /** Listing cards (category pages, home) say whether the company is verified. */
    public function test_listing_cards_show_the_company_badge(): void
    {
        $city = 'badgecity' . strtolower(\Illuminate\Support\Str::random(5));
        $verified = $this->makeVerified($this->makeStore($this->makeUser('seller')));
        $plain = $this->makeStore($this->makeUser('seller'));
        $a = $this->makeListing($verified, ['category' => 'motorcycles', 'city' => $city]);
        $b = $this->makeListing($plain, ['category' => 'motorcycles', 'city' => $city]);
        \Illuminate\Support\Facades\Cache::flush();

        $cards = collect($this->api('GET', "search/{$city}/motorcycles?page=1")->assertOk()->json('data'))
            ->keyBy(fn ($card) => (int) $card['id']);
        $this->assertTrue($cards[$a->id]['attributes']['seller']['verified']);
        $this->assertFalse($cards[$b->id]['attributes']['seller']['verified']);
    }

    /**
     * rents.ma's own free stores need no documents: the store app must not ask them to verify
     * (/me loaded the store without approved_at, so they were never recognised as exempt).
     */
    public function test_own_free_stores_are_not_asked_to_verify(): void
    {
        $owner = $this->makeUser('seller');
        $this->makeStore($owner, ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $this->assertNull($this->api('GET', 'me', [], $owner)->json('data.attributes.store_verification'));

        $partner = $this->makeUser('seller');
        $this->makeStore($partner);
        $this->assertNotNull($this->api('GET', 'me', [], $partner)->json('data.attributes.store_verification'));
        $this->assertNotSame('verified', $this->api('GET', 'me', [], $partner)->json('data.attributes.store_verification'));
    }
}

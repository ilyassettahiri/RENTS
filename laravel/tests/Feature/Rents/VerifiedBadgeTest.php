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
}

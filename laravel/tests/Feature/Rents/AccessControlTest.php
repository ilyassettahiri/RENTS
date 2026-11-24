<?php

namespace Tests\Feature\Rents;

use App\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * One store can never read or change another store's data, and private details stay private.
 * Each test covers a hole that existed and was closed (security review, Nov 2026).
 */
class AccessControlTest extends RentsTestCase
{
    public function test_a_store_cannot_read_or_change_another_stores_booking(): void
    {
        $sellerA = $this->makeUser('seller');
        $sellerB = $this->makeUser('seller');
        $this->makeStore($sellerB);
        $listing = $this->makeListing($this->makeStore($sellerA));
        $booking = $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(5), now()->addDays(7));

        // Refused either way (403 or 404, "not yours"), and nothing of the booking comes back
        $read = $this->api('GET', "reservations/{$booking}", [], $sellerB, true);
        $this->assertContains($read->getStatusCode(), [403, 404]);
        $this->assertStringNotContainsString('Test guest', $read->getContent());
        $this->api('PATCH', "reservations/{$booking}/status", ['status' => 'canceled'], $sellerB)->assertNotFound();
        $this->api('PATCH', "seller-reservations/{$booking}", ['first_name' => 'HACKED'], $sellerB)->assertNotFound();
        $this->assertSame('upcoming', DB::table('reservations')->where('id', $booking)->value('status'));

        $this->api('GET', "reservations/{$booking}", [], $sellerA, true)->assertOk();
    }

    public function test_a_store_cannot_delete_another_stores_listing(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));

        $this->api('DELETE', "deletelistings/{$listing->id}", [], $this->makeUser('seller'))->assertForbidden();
        $this->assertNull(DB::table('listings')->where('id', $listing->id)->value('deleted_at'));
    }

    public function test_account_lists_and_profiles_are_private(): void
    {
        $seller = $this->makeUser('seller');
        $other = $this->makeUser('seller');

        $this->api('GET', 'users', [], $seller, true)->assertForbidden();
        $this->api('GET', "users/{$other->id}", [], $seller, true)->assertForbidden();
        $this->api('GET', "users/{$seller->id}", [], $seller, true)->assertOk();
        $this->api('GET', 'users', [], $this->makeUser('super-admin'), true)->assertOk();
    }

    public function test_a_listing_never_reveals_its_owners_account_email(): void
    {
        $owner = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($owner));

        $response = $this->api('GET', "listings/{$listing->id}?include=user", [], $this->makeUser('customer'), true);

        $response->assertStatus(400);
        $this->assertStringNotContainsString($owner->email, $response->getContent());
    }

    public function test_removed_routes_stay_removed(): void
    {
        $user = $this->makeUser('seller');
        foreach (['dashboardfronts', 'currentlyhostingfronts', 'upcomingfronts', 'completedfronts', 'favorites/1'] as $uri) {
            $this->api('GET', $uri, [], $user, true)->assertNotFound();
        }
    }

    public function test_the_contact_form_is_rate_limited_per_visitor(): void
    {
        $body = ['data' => ['type' => 'contacts', 'attributes' => []]]; // invalid on purpose: no email is sent
        $send = fn (string $visitor) => $this->withServerVariables(['REMOTE_ADDR' => $visitor])
            ->api('POST', 'contacts', $body, null, true)->getStatusCode();

        $this->assertSame([422, 422, 422, 429], [$send('41.250.0.1'), $send('41.250.0.1'), $send('41.250.0.1'), $send('41.250.0.1')]);
        $this->assertSame(422, $send('41.250.0.2'), 'another visitor is not blocked');
    }

    public function test_the_real_visitor_address_is_read_only_from_cloudflare(): void
    {
        $resolve = function (string $remote, string $forwardedFor) {
            $request = Request::create('/', 'GET', [], [], [], ['REMOTE_ADDR' => $remote, 'HTTP_X_FORWARDED_FOR' => $forwardedFor]);
            app(TrustProxies::class)->handle($request, fn () => response(''));
            return $request->ip();
        };

        $this->assertSame('196.64.55.102', $resolve('162.158.1.10', '196.64.55.102'), 'via Cloudflare');
        $this->assertSame('5.6.7.8', $resolve('5.6.7.8', '1.2.3.4'), 'faked header sent straight to the server');
    }
}

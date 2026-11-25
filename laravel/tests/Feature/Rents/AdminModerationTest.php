<?php

namespace Tests\Feature\Rents;

use App\Mail\ListingStatusMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** Admin dashboard: listing moderation and subscription payments. */
class AdminModerationTest extends RentsTestCase
{
    public function test_only_super_admins(): void
    {
        $seller = $this->makeUser('seller');
        $this->api('GET', 'admin/listings')->assertUnauthorized();
        $this->api('GET', 'admin/listings', [], $seller)->assertForbidden();
        $this->api('GET', 'admin/payments', [], $seller)->assertForbidden();
        $this->api('PATCH', 'admin/listings/1/moderation', ['action' => 'restore'], $seller)->assertForbidden();
    }

    public function test_listings_of_every_company_with_filters(): void
    {
        $admin = $this->makeUser('super-admin');
        $storeA = $this->makeStore($this->makeUser('seller'));
        $storeB = $this->makeStore($this->makeUser('seller'));
        $a = $this->makeListing($storeA, ['category' => 'cars', 'city' => 'agadir', 'title' => 'Moderation test car']);
        $b = $this->makeListing($storeB, ['title' => 'Moderation test scooter']);
        $this->makeBooking($a, $this->makeUser('customer'), 'completed', now()->subDays(5), now()->subDays(3));

        $rows = collect($this->api('GET', "admin/listings?store={$storeA->id}", [], $admin)->assertOk()->json('data'));
        $this->assertSame([(string) $a->id], $rows->pluck('id')->all());
        $this->assertSame(1, $rows[0]['bookings']);

        $cars = collect($this->api('GET', 'admin/listings?category=cars&q=Moderation test', [], $admin)->json('data'))->pluck('id');
        $this->assertTrue($cars->contains((string) $a->id));
        $this->assertFalse($cars->contains((string) $b->id));
    }

    public function test_a_suspended_listing_stays_hidden_until_restored(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $page = "listings/{$listing->category}/{$listing->url}";

        $this->api('PATCH', "admin/listings/{$listing->id}/moderation", ['action' => 'suspend'], $admin)->assertStatus(422); // reason required
        $this->api('PATCH', "admin/listings/{$listing->id}/moderation", ['action' => 'suspend', 'reason' => 'Photos are not of the real scooter.'], $admin)->assertOk();

        $this->api('GET', $page)->assertOk()->assertJsonPath('data.attributes.bookable', false);
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(5), now()->addDays(7)))->assertStatus(409);
        Mail::assertQueued(ListingStatusMail::class, fn ($m) => $m->status === 'rejected' && $m->reason === 'Photos are not of the real scooter.');

        // The company sets it active again from the store app: still hidden
        $this->api('PATCH', "listings/{$listing->id}/status", ['status' => 'active'], $seller)->assertOk();
        $this->api('GET', $page)->assertJsonPath('data.attributes.bookable', false);
        $suspended = collect($this->api('GET', 'admin/listings?moderation=suspended', [], $admin)->json('data'))->pluck('id');
        $this->assertTrue($suspended->contains((string) $listing->id));

        Mail::fake();
        $this->api('PATCH', "admin/listings/{$listing->id}/moderation", ['action' => 'restore'], $admin)->assertOk();
        $this->api('GET', $page)->assertJsonPath('data.attributes.bookable', true);
        Mail::assertQueued(ListingStatusMail::class, fn ($m) => $m->status === 'active');
    }

    public function test_existing_moderation_values_do_not_hide_listings(): void
    {
        // The column's default ("pending_review") and other old values must not hide anything
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')), ['admin_status' => 'pending_review']);
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertJsonPath('data.attributes.bookable', true);
    }

    public function test_payments_with_monthly_totals(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $before = $this->api('GET', 'admin/payments', [], $admin)->json('meta');

        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'method' => 'cash', 'months' => 1, 'reference' => 'MOD-TEST-1'], $admin)->assertCreated();
        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 400, 'method' => 'bank_transfer', 'months' => 2, 'reference' => 'MOD-TEST-2'], $admin)->assertCreated();

        $res = $this->api('GET', "admin/payments?store={$store->id}", [], $admin)->assertOk()->json();
        $this->assertSame(['MOD-TEST-2', 'MOD-TEST-1'], collect($res['data'])->pluck('reference')->all());
        $this->assertEquals(600, $res['meta']['total_amount']);
        $this->assertSame(2, $res['meta']['total'], 'number of payments');
        $this->assertCount(12, $res['meta']['months']);
        $this->assertEquals(600, collect($res['meta']['months'])->last()['amount']);

        $all = $this->api('GET', 'admin/payments', [], $admin)->json('meta');
        $this->assertEquals($before['total_amount'] + 600, $all['total_amount']);
    }
}

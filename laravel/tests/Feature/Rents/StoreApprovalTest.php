<?php

namespace Tests\Feature\Rents;

use App\Mail\StoreReviewMail;
use App\Models\Onlinestore;
use Illuminate\Support\Facades\Mail;

/** Phase 3A: a new company's listings appear on rents.ma only once the super-admin approves it. */
class StoreApprovalTest extends RentsTestCase
{
    public function test_a_new_store_waits_for_review_and_the_admin_is_emailed(): void
    {
        $this->makeUser('super-admin');
        $company = $this->makeUser('seller');

        $this->api('POST', 'onlinestores', ['data' => ['type' => 'onlinestores', 'attributes' => [
            'name' => 'Approval Test Rentals', 'email' => $company->email, 'description' => 'Scooters',
        ]]], $company, true)->assertStatus(201);

        $store = Onlinestore::withoutGlobalScopes()->where('user_id', $company->id)->firstOrFail();
        $this->assertSame(Onlinestore::PENDING, $store->admin_status);
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'admin_new');
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'received' && $m->hasTo($company->email));
    }

    public function test_listings_of_a_store_under_review_are_not_public(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        $listing = $this->makeListing($store);

        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertNotFound();
        $this->api('GET', "stores/{$store->url}")->assertNotFound();
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(5), now()->addDays(7)))
            ->assertNotFound();
    }

    public function test_only_a_super_admin_can_approve(): void
    {
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company, ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);

        $this->api('POST', "admin/stores/{$store->id}/approve", [], $company)->assertForbidden();
        $this->api('GET', 'admin/stores', [], $company)->assertForbidden();
        $this->api('GET', 'admin/stores')->assertUnauthorized();
        $this->assertSame(Onlinestore::PENDING, $this->store($store)->admin_status);
    }

    public function test_approval_starts_the_free_month_and_makes_listings_public(): void
    {
        $admin = $this->makeUser('super-admin');
        // A new company store reads "free" until approved (column default); its documents are approved
        $store = $this->makeVerified($this->makeStore($this->makeUser('seller'), [
            'admin_status' => Onlinestore::PENDING, 'approved_at' => null,
            'subscription_status' => 'free', 'subscription_ends_at' => null,
        ]));
        $listing = $this->makeListing($store);

        $this->api('POST', "admin/stores/{$store->id}/approve", [], $admin)->assertOk();

        $store = $this->store($store);
        $this->assertSame(Onlinestore::APPROVED, $store->admin_status);
        $this->assertSame('trial', $store->subscription_status);
        $this->assertTrue($store->subscription_ends_at->isSameDay(now()->addDays(30)));
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'approved');

        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk();
        $this->api('GET', "stores/{$store->url}")->assertOk();
    }

    public function test_a_rejected_store_that_updates_its_details_applies_again(): void
    {
        $admin = $this->makeUser('super-admin');
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company, ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);

        $this->api('POST', "admin/stores/{$store->id}/reject", [], $admin)->assertStatus(422); // reason required
        $this->api('POST', "admin/stores/{$store->id}/reject", ['reason' => 'Patente number missing'], $admin)->assertOk();
        $this->assertSame(Onlinestore::REJECTED, $this->store($store)->admin_status);
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'rejected');

        $attributes = ['name' => $store->name, 'email' => $store->email, 'description' => 'Updated', 'patente_number' => 'PAT-1'];
        $this->api('PATCH', "onlinestores/{$store->id}", [
            'data' => ['type' => 'onlinestores', 'id' => (string) $store->id, 'attributes' => $attributes],
            'attributes' => $attributes,
        ], $company, true)->assertSuccessful();

        $this->assertSame(Onlinestore::PENDING, $this->store($store)->admin_status);
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'admin_new' && $m->resubmitted);
    }

    public function test_suspending_hides_listings_but_existing_bookings_still_show(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $bookingId = $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(3), now()->addDays(5));
        $checkoutId = \DB::table('reservations')->where('id', $bookingId)->value('checkout_id');

        $this->api('POST', "admin/stores/{$store->id}/suspend", ['reason' => 'Complaints from customers'], $admin)->assertOk();

        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertNotFound();
        $this->api('GET', "thank-you/{$checkoutId}")->assertOk()->assertSee($listing->title);
        Mail::assertQueued(StoreReviewMail::class, fn ($m) => $m->event === 'suspended');
    }

    public function test_a_super_admin_store_is_approved_and_free_at_once(): void
    {
        $owner = $this->makeUser('super-admin');

        $this->api('POST', 'onlinestores', ['data' => ['type' => 'onlinestores', 'attributes' => [
            'name' => 'Owner Fleet Test', 'email' => $owner->email, 'description' => 'Own fleet',
        ]]], $owner, true)->assertStatus(201);

        $store = Onlinestore::withoutGlobalScopes()->where('user_id', $owner->id)->firstOrFail();
        $this->assertSame(Onlinestore::APPROVED, $store->admin_status);
        $this->assertSame(Onlinestore::FREE, $store->subscription_status);
    }
}

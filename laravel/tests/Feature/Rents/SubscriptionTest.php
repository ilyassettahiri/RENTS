<?php

namespace Tests\Feature\Rents;

use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * Phase 3B: the 200 DH monthly subscription. Reminders 7 days and 1 day before the end, 7 grace
 * days, then the listings are hidden until the super-admin records a payment. Each email once.
 */
class SubscriptionTest extends RentsTestCase
{
    private function check(): void
    {
        Artisan::call('subscriptions:check');
    }

    /** Events of the SubscriptionMail emails queued since the last call, then forget them. */
    private function sentEvents(): array
    {
        $events = Mail::queued(SubscriptionMail::class)->map(fn ($m) => $m->event)->values()->all();
        Mail::fake();
        return $events;
    }

    public function test_each_stage_sends_its_email_once(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $end = $store->subscription_ends_at;

        $stages = [
            [$end->copy()->subDays(6), 'remind_7'],
            [$end->copy()->subHours(12), 'remind_1'],
            [$end->copy()->addDay(), 'overdue'],
            [$end->copy()->addDays(8), 'hidden'],
        ];
        foreach ($stages as [$when, $event]) {
            $this->travelTo($when);
            $this->check();
            $this->assertSame([$event], $this->sentEvents(), "first run at stage $event");
            $this->check();
            $this->assertSame([], $this->sentEvents(), "second run at stage $event sends nothing");
        }
        $this->assertSame('past_due', $this->store($store)->subscription_status);
    }

    public function test_listings_stay_online_during_the_grace_days_then_are_hidden(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $end = $store->subscription_ends_at;

        $this->travelTo($end->copy()->addDays(3));
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->assertJsonPath('data.attributes.bookable', true);

        $this->travelTo($end->copy()->addDays(8));
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->assertJsonPath('data.attributes.bookable', false);
        $this->api('GET', "stores/{$store->url}")->assertNotFound();
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(5), now()->addDays(7)))
            ->assertStatus(409)->assertJsonPath('code', 'listing_unavailable');
    }

    public function test_a_payment_brings_hidden_listings_back_and_restarts_the_month(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $this->travelTo($store->subscription_ends_at->copy()->addDays(10));

        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'method' => 'bank_transfer', 'reference' => 'TEST-VIR-1', 'months' => 1], $admin)
            ->assertCreated();

        $store = $this->store($store);
        $this->assertSame('active', $store->subscription_status);
        $this->assertTrue($store->subscription_ends_at->isSameDay(now()->addMonthNoOverflow()), 'late payment counts from today');
        $this->assertSame(['paid'], $this->sentEvents());
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertJsonPath('data.attributes.bookable', true);
        $this->assertDatabaseHas('payments', ['onlinestore_id' => $store->id, 'transaction_id' => 'TEST-VIR-1', 'status' => 'succeeded']);
    }

    public function test_an_early_payment_extends_from_the_current_end_date(): void
    {
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));
        $end = $store->subscription_ends_at->copy();
        $this->travelTo($end->copy()->subDays(3));

        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 600, 'method' => 'cash', 'months' => 3], $admin)->assertCreated();

        $this->assertSame($end->copy()->addMonthsNoOverflow(3)->toDateString(), $this->store($store)->subscription_ends_at->toDateString());
    }

    public function test_payment_rules(): void
    {
        $admin = $this->makeUser('super-admin');
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company);
        $free = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $payment = ['amount' => 200, 'method' => 'cash', 'months' => 1, 'reference' => 'TEST-REF-2'];

        $this->api('POST', "admin/stores/{$store->id}/payments", $payment, $company)->assertForbidden();
        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'months' => 1], $admin)->assertStatus(422);
        $this->api('POST', "admin/stores/{$free->id}/payments", $payment, $admin)->assertStatus(422);
        $this->api('POST', "admin/stores/{$store->id}/payments", $payment, $admin)->assertCreated();
        $this->api('POST', "admin/stores/{$store->id}/payments", $payment, $admin)->assertStatus(422); // same reference
    }

    public function test_free_stores_are_never_reminded_or_hidden(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $listing = $this->makeListing($store);

        $this->travelTo(now()->addYear());
        $this->check();

        $this->assertSame([], $this->sentEvents());
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertJsonPath('data.attributes.bookable', true);
    }

    public function test_payments_are_kept_when_an_account_is_deleted(): void
    {
        $admin = $this->makeUser('super-admin');
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company);
        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'method' => 'cash', 'months' => 1], $admin)->assertCreated();

        $this->api('DELETE', "users/{$company->id}", [], $admin, true)->assertStatus(409);
        $this->assertDatabaseHas('users', ['id' => $company->id]);

        $this->expectException(\Illuminate\Database\QueryException::class);
        DB::table('users')->where('id', $company->id)->delete();
    }
}

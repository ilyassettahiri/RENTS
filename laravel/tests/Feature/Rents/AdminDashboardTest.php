<?php

namespace Tests\Feature\Rents;

use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** Admin dashboard API (admin.rents.ma): marketplace overview and manual reminders. */
class AdminDashboardTest extends RentsTestCase
{
    public function test_only_super_admins_see_the_overview(): void
    {
        $this->api('GET', 'admin/overview')->assertUnauthorized();
        $this->api('GET', 'admin/overview', [], $this->makeUser('seller'))->assertForbidden();
        $this->api('GET', 'admin/overview', [], $this->makeUser('customer'))->assertForbidden();
        $this->api('GET', 'admin/overview', [], $this->makeUser('super-admin'))->assertOk();
    }

    public function test_the_overview_counts_companies_income_listings_and_bookings(): void
    {
        $admin = $this->makeUser('super-admin');
        $before = $this->api('GET', 'admin/overview', [], $admin)->json('data');

        $trial = $this->makeStore($this->makeUser('seller'));                       // free month, ends in 30 days
        $soon = $this->makeStore($this->makeUser('seller'), ['subscription_ends_at' => now()->addDays(3)->endOfDay()]);
        $hidden = $this->makeStore($this->makeUser('seller'), ['subscription_status' => 'past_due', 'subscription_ends_at' => now()->subDays(10)]);
        $this->makeStore($this->makeUser('seller'), ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        $listing = $this->makeListing($trial);
        $this->makeListing($hidden); // hidden store: not online
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(2), now()->addDays(4));
        $this->api('POST', "admin/stores/{$soon->id}/payments", ['amount' => 200, 'method' => 'cash', 'months' => 1], $admin)->assertCreated();

        $d = $this->api('GET', 'admin/overview', [], $admin)->assertOk()->json('data');

        $this->assertSame($before['companies']['total'] + 4, $d['companies']['total']);
        $this->assertSame($before['companies']['pending_review'] + 1, $d['companies']['pending_review']);
        $this->assertSame($before['companies']['subscriptions']['free_month'] + 1, $d['companies']['subscriptions']['free_month']);
        $this->assertSame($before['companies']['subscriptions']['paid'] + 1, $d['companies']['subscriptions']['paid']);
        $this->assertSame($before['companies']['subscriptions']['hidden'] + 1, $d['companies']['subscriptions']['hidden']);
        $this->assertEquals($before['income']['this_month']['amount'] + 200, $d['income']['this_month']['amount']);
        $this->assertSame($before['listings']['online'] + 1, $d['listings']['online']);
        $this->assertSame($before['listings']['total'] + 2, $d['listings']['total']);
        $this->assertSame($before['bookings']['this_month'] + 1, $d['bookings']['this_month']);

        $attentionIds = collect($d['attention'])->pluck('id');
        $this->assertTrue($attentionIds->contains((string) $hidden->id), 'hidden store needs attention');
        $this->assertFalse($attentionIds->contains((string) $trial->id), 'store with 30 days left does not');

        $row = collect($d['stores'])->firstWhere('id', (string) $trial->id);
        $this->assertSame(1, $row['listings_online']);
        $this->assertSame(1, $row['bookings_this_month']);
    }

    public function test_the_overview_has_twelve_months_of_trends(): void
    {
        $admin = $this->makeUser('super-admin');
        $before = collect($this->api('GET', 'admin/overview', [], $admin)->assertOk()->json('data.trends'))->keyBy('month');

        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', now()->addDays(5), now()->addDays(7), ['total' => 300]);
        $this->makeBooking($listing, $this->makeUser('customer'), 'canceled', now()->addDays(9), now()->addDays(10), ['total' => 999]);
        $this->api('POST', "admin/stores/{$store->id}/payments", ['amount' => 200, 'method' => 'cash', 'months' => 1], $admin)->assertCreated();

        $trends = $this->api('GET', 'admin/overview', [], $admin)->json('data.trends');
        $this->assertCount(12, $trends);
        $this->assertSame(now()->format('Y-m'), end($trends)['month'], 'last entry is this month');
        $this->assertSame(now()->subMonths(11)->format('Y-m'), $trends[0]['month']);

        $now = collect($trends)->keyBy('month')[now()->format('Y-m')];
        $was = $before[now()->format('Y-m')];
        $this->assertSame($was['bookings'] + 2, $now['bookings']);
        $this->assertEquals($was['booking_value'] + 300, $now['booking_value'], 'canceled bookings are not counted in the value');
        $this->assertSame($was['new_companies'] + 1, $now['new_companies']);
        $this->assertSame($was['new_customers'] + 2, $now['new_customers']);
        $this->assertEquals($was['income'] + 200, $now['income']);
    }

    public function test_the_overview_uses_the_same_number_of_queries_whatever_the_companies(): void
    {
        $admin = $this->makeUser('super-admin');
        $count = function () use ($admin) {
            DB::flushQueryLog();
            DB::enableQueryLog();
            $this->api('GET', 'admin/overview', [], $admin)->assertOk();
            $n = count(DB::getQueryLog());
            DB::disableQueryLog();
            return $n;
        };

        $count(); // warm-up (permission cache)
        $this->makeListing($this->makeStore($this->makeUser('seller')));
        $first = $count();
        foreach (range(1, 6) as $i) {
            $this->makeListing($this->makeStore($this->makeUser('seller')));
        }

        $this->assertSame($first, $count());
    }

    public function test_a_reminder_can_be_sent_by_hand(): void
    {
        $admin = $this->makeUser('super-admin');
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company, ['subscription_ends_at' => now()->addDays(12)->endOfDay()]);

        $this->api('POST', "admin/stores/{$store->id}/remind", [], $company)->assertForbidden();
        $this->api('POST', "admin/stores/{$store->id}/remind", [], $admin)->assertOk()->assertJsonPath('data.attributes.reminder', 'remind');
        Mail::assertQueued(SubscriptionMail::class, fn ($m) => $m->event === 'remind' && $m->hasTo($store->email));

        $this->travelTo($store->subscription_ends_at->copy()->addDays(2));
        $this->api('POST', "admin/stores/{$store->id}/remind", [], $admin)->assertOk()->assertJsonPath('data.attributes.reminder', 'overdue');

        $free = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $this->api('POST', "admin/stores/{$free->id}/remind", [], $admin)->assertStatus(422);
    }

    public function test_the_manual_reminder_email_renders_in_both_languages(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['subscription_ends_at' => now()->addDays(12)->endOfDay()]);
        foreach (['fr' => 'se termine le', 'en' => 'ends on'] as $lang => $phrase) {
            $mail = new SubscriptionMail($store, 'remind');
            $mail->lang = $lang;
            $this->assertStringContainsString($phrase, $mail->render());
        }
    }
}

<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Mail\AdminDailySummaryMail;
use App\Models\Onlinestore;
use App\Support\SubscriptionSettings;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** admin:daily-summary: morning email to the rents.ma team. */
class AdminDailySummaryTest extends RentsTestCase
{
    /** A day in the past nothing else happened on, so other test data doesn't count. */
    private function quietDay(): \Illuminate\Support\Carbon
    {
        return now()->subYears(3)->startOfDay();
    }

    public function test_the_numbers_match_what_happened(): void
    {
        $day = $this->quietDay();
        $this->travelTo($day->copy()->setTime(10, 0));
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store, ['title' => 'Summary Scooter']);
        $guest = $this->makeUser('customer');
        $booked = $this->makeBooking($listing, $guest, 'upcoming', now()->addDays(3), now()->addDays(5), ['total' => 300]);
        $this->makeBooking($listing, $guest, 'canceled', now()->addDays(8), now()->addDays(9), ['total' => 999]);
        DB::table('reviews')->insert(['rating' => 1, 'description' => 'Terrible summary test', 'status' => 'published', 'user_id' => $guest->id, 'reservation_id' => $booked,
            'seller_id' => $listing->user_id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now()]);
        foreach (range(1, 6) as $i) {
            DB::table('activity_log')->insert(['action' => 'account.sign_in_failed', 'target_user_id' => $guest->id, 'ip' => "10.0.0.$i", 'created_at' => now()]);
        }
        $this->travelBack();

        $s = AdminDailySummary::build($day);

        $this->assertSame(2, $s['yesterday']['bookings']);
        $this->assertEquals(300, $s['yesterday']['booking_value'], 'canceled bookings are not counted in the value');
        $this->assertSame(1, $s['yesterday']['cancellations']);
        $this->assertSame(1, $s['yesterday']['new_listings']);
        $this->assertSame('Summary Scooter', $s['action']['low_reviews'][0]['listing']);
        $this->assertSame(6, $s['security']['failed'][0]['attempts']);
        $this->assertSame(6, $s['security']['failed'][0]['ips']);
        $this->assertTrue($s['has_content']);
    }

    public function test_it_lists_companies_waiting_and_unpaid_subscriptions(): void
    {
        $pending = $this->makeStore($this->makeUser('seller'), ['name' => 'Summary Pending', 'admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        $overdue = $this->makeStore($this->makeUser('seller'), ['name' => 'Summary Overdue', 'subscription_status' => 'active', 'subscription_ends_at' => now()->subDays(2)->endOfDay()]);

        $s = AdminDailySummary::build($this->quietDay());

        $this->assertContains($pending->id, array_column($s['action']['pending'], 'id'));
        $this->assertContains($overdue->id, array_column($s['action']['overdue'], 'id'));
    }

    public function test_the_email_goes_to_super_admins_only_and_renders(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin', ['email' => 'summary-admin@test.local']);
        $seller = $this->makeUser('seller', ['email' => 'summary-seller@test.local']);
        $this->makeStore($seller, ['name' => 'Summary Waiting Store', 'admin_status' => Onlinestore::PENDING, 'approved_at' => null]);

        $this->artisan('admin:daily-summary')->assertSuccessful();

        Mail::assertSent(AdminDailySummaryMail::class, fn ($m) => $m->hasTo('summary-admin@test.local') && str_contains($m->render(), 'Summary Waiting Store'));
        Mail::assertNotSent(AdminDailySummaryMail::class, fn ($m) => $m->hasTo('summary-seller@test.local'));
    }

    public function test_nothing_is_sent_when_switched_off(): void
    {
        Mail::fake();
        $this->makeUser('super-admin');
        $this->makeStore($this->makeUser('seller'), ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        SubscriptionSettings::get()->save(['daily_summary' => false], null);

        $this->artisan('admin:daily-summary')->assertSuccessful();
        Mail::assertNothingQueued();
        Mail::assertNothingSent();
    }

    public function test_a_quiet_day_has_no_content(): void
    {
        $s = AdminDailySummary::build($this->quietDay()->subYear());
        $this->assertSame(0, $s['yesterday']['bookings']);
        $this->assertSame([], $s['security']['failed']);
    }

    public function test_the_switch_is_in_the_settings(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->assertTrue($this->api('GET', 'admin/settings', [], $admin)->json('data.daily_summary'));
        $body = $this->api('GET', 'admin/settings', [], $admin)->json('data');
        $this->api('PUT', 'admin/settings', array_merge($body, ['daily_summary' => false]), $admin)->assertOk()->assertJsonPath('data.daily_summary', false);
    }

    public function test_documents_waiting_for_review_are_listed(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['name' => 'Summary Docs Store', 'admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        DB::table('store_documents')->insert(['onlinestore_id' => $store->id, 'type' => 'rc', 'path' => 'private/x.pdf', 'status' => 'pending', 'created_at' => now(), 'updated_at' => now()]);

        $s = AdminDailySummary::build($this->quietDay());

        $row = collect($s['action']['documents'])->firstWhere('id', $store->id);
        $this->assertSame(1, $row['documents']);
        $this->assertTrue($s['has_content']);
    }

    public function test_failed_emails_are_reported(): void
    {
        $day = $this->quietDay()->subMonths(2);
        foreach (['App\\Mail\\ReservationConfirmationMail', 'App\\Mail\\ReservationConfirmationMail', 'App\\Mail\\NewBookingSellerMail'] as $i => $job) {
            DB::table('failed_jobs')->insert(['uuid' => (string) \Illuminate\Support\Str::uuid(), 'connection' => 'redis', 'queue' => 'default',
                'payload' => json_encode(['displayName' => $job]), 'exception' => 'Mailgun 401', 'failed_at' => $day->copy()->setTime(9, $i)]);
        }

        $s = AdminDailySummary::build($day);

        $this->assertSame(3, $s['system']['failed_total']);
        $this->assertSame(['job' => 'ReservationConfirmationMail', 'count' => 2], $s['system']['failed_jobs'][0]);
        $this->assertTrue($s['has_content']);
        $html = (new AdminDailySummaryMail($s, 'fr'))->render();
        $this->assertStringContainsString('ReservationConfirmationMail × 2', $html);
        $this->assertStringContainsString('queue:retry all', $html);
    }
}

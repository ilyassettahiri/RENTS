<?php

namespace Tests\Feature\Rents;

use App\Console\Commands\AdminDailySummary;
use App\Mail\AdminNoticeMail;
use App\Models\Report;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** "Report a problem": travellers report a company or listing, the team handles it in the admin. */
class ReportTest extends RentsTestCase
{
    private function body(array $extra = []): array
    {
        return array_merge(['reason' => 'no_show', 'message' => 'Nobody came to the meeting point at 10am.'], $extra);
    }

    public function test_a_guest_reports_a_listing_and_the_team_is_emailed(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);

        $this->api('POST', 'reports', $this->body(['listing_id' => $listing->id]))->assertStatus(422); // email required for guests
        $this->api('POST', 'reports', $this->body(['listing_id' => $listing->id, 'email' => 'guest-report@test.local', 'name' => 'Anna']))->assertStatus(201);

        $report = Report::where('email', 'guest-report@test.local')->firstOrFail();
        $this->assertSame($store->id, (int) $report->onlinestore_id);   // company taken from the listing
        $this->assertSame($listing->id, (int) $report->listing_id);
        $this->assertSame('open', $report->status);
        $this->assertNull($report->reporter_id);
        Mail::assertQueued(AdminNoticeMail::class, fn ($m) => $m->hasTo('contact@rents.ma') && str_contains($m->noticeText, 'Nobody came'));
        $this->assertDatabaseHas('activity_log', ['action' => 'report.created', 'subject_id' => $report->id, 'actor_role' => 'guest']);
    }

    public function test_a_signed_in_customer_report_is_linked_to_their_booking(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $customer = $this->makeUser('customer');
        $bookingId = $this->makeBooking($listing, $customer, 'completed', now()->subDays(3), now()->subDay());

        $this->api('POST', 'reports', $this->body(['store_id' => $store->id, 'reason' => 'different_price', 'source' => 'chat']), $customer)->assertStatus(201);

        $report = Report::where('reporter_id', $customer->id)->firstOrFail();
        $this->assertSame($customer->email, $report->email);
        $this->assertSame((int) $bookingId, (int) $report->reservation_id);
        $this->assertSame('chat', $report->source);
    }

    public function test_the_booking_page_links_its_own_booking_even_an_old_one_without_store(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $customer = $this->makeUser('customer');
        $older = $this->makeBooking($listing, $customer, 'completed', now()->subDays(20), now()->subDays(18));
        $latest = $this->makeBooking($listing, $customer, 'completed', now()->subDays(3), now()->subDay());
        DB::table('reservations')->whereIn('id', [$older, $latest])->update(['onlinestore_id' => null]); // booked before the column existed

        // The booking page sends its number: that booking, not the latest one
        $this->api('POST', 'reports', $this->body(['listing_id' => $listing->id, 'reservation_id' => $older]), $customer)->assertStatus(201);
        $this->assertSame((int) $older, (int) Report::where('reporter_id', $customer->id)->latest('id')->value('reservation_id'));

        // Without a number: the latest booking with this company, found through the listing
        $this->api('POST', 'reports', $this->body(['store_id' => $store->id]), $customer)->assertStatus(201);
        $this->assertSame((int) $latest, (int) Report::where('reporter_id', $customer->id)->latest('id')->value('reservation_id'));
    }

    public function test_someone_elses_booking_number_is_not_linked(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $listing = $this->makeListing($store);
        $other = $this->makeBooking($listing, $this->makeUser('customer'), 'completed', now()->subDays(3), now()->subDay());
        $customer = $this->makeUser('customer');

        $this->api('POST', 'reports', $this->body(['listing_id' => $listing->id, 'reservation_id' => $other]), $customer)->assertStatus(201);
        $this->assertNull(Report::where('reporter_id', $customer->id)->value('reservation_id'));
    }

    public function test_the_chat_reports_the_company_of_the_person_you_talk_to(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $customer = $this->makeUser('customer');

        $this->api('POST', 'reports', $this->body(['company_user_id' => $seller->id, 'source' => 'chat']), $customer)->assertStatus(201);
        $this->assertSame($store->id, (int) Report::where('reporter_id', $customer->id)->value('onlinestore_id'));

        // Another customer is not a company
        $this->api('POST', 'reports', $this->body(['company_user_id' => $this->makeUser('customer')->id]), $customer)->assertStatus(422);
    }

    public function test_bad_reports_are_refused(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $customer = $this->makeUser('customer');

        $this->api('POST', 'reports', $this->body(['reason' => 'boring']), $customer)->assertStatus(422)->assertJsonValidationErrors(['reason', 'store_id']);
        $this->api('POST', 'reports', $this->body(['store_id' => $store->id, 'message' => 'short']), $customer)->assertStatus(422)->assertJsonValidationErrors(['message']);
        $this->api('POST', 'reports', $this->body(['store_id' => 99999999]), $customer)->assertStatus(422);
        $this->assertSame(0, Report::where('reporter_id', $customer->id)->count());
    }

    public function test_the_hidden_bot_field_drops_the_report(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        $this->api('POST', 'reports', $this->body(['store_id' => $store->id, 'email' => 'bot@test.local', 'website' => 'http://spam']))->assertStatus(201);
        $this->assertSame(0, Report::where('email', 'bot@test.local')->count());
        Mail::assertNothingQueued();
    }

    public function test_reports_are_rate_limited(): void
    {
        $store = $this->makeStore($this->makeUser('seller'));
        for ($i = 0; $i < 3; $i++) {
            $this->api('POST', 'reports', $this->body(['store_id' => $store->id, 'email' => 'many@test.local']))->assertStatus(201);
        }
        $this->api('POST', 'reports', $this->body(['store_id' => $store->id, 'email' => 'many@test.local']))->assertStatus(429);
    }

    public function test_only_a_super_admin_sees_and_resolves_reports(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $report = Report::create(['onlinestore_id' => $store->id, 'email' => 'r@test.local', 'reason' => 'scam', 'message' => 'Asked for a deposit by Western Union.']);

        $this->api('GET', 'admin/reports', [], $seller)->assertForbidden();
        $this->api('PATCH', "admin/reports/{$report->id}", ['status' => 'resolved'], $seller)->assertForbidden();
        $this->api('GET', 'admin/reports')->assertUnauthorized();

        $this->api('GET', 'admin/reports', [], $admin)->assertOk()
            ->assertJsonPath('meta.open', Report::where('status', 'open')->count())
            ->assertJsonFragment(['id' => (string) $report->id, 'reason' => 'scam']);

        $this->api('PATCH', "admin/reports/{$report->id}", ['status' => 'resolved', 'admin_note' => 'Called the company, deposit refunded.'], $admin)
            ->assertOk()->assertJsonPath('data.status', 'resolved')->assertJsonPath('data.admin_note', 'Called the company, deposit refunded.');
        $this->assertNotNull($report->fresh()->resolved_at);
        $this->assertDatabaseHas('activity_log', ['action' => 'report.resolved', 'subject_id' => $report->id]);

        $this->api('GET', "admin/reports?status=all&store={$store->id}", [], $admin)->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'admin/reports?status=open', [], $admin)->assertOk()->assertJsonMissing(['id' => (string) $report->id]);

        $this->api('PATCH', "admin/reports/{$report->id}", ['status' => 'open'], $admin)->assertOk()->assertJsonPath('data.resolved_at', null);
    }

    public function test_open_reports_are_in_the_morning_summary(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['name' => 'Summary Report Rentals']);
        Report::create(['onlinestore_id' => $store->id, 'email' => 's@test.local', 'reason' => 'safety', 'message' => 'Brakes did not work properly.']);

        $summary = AdminDailySummary::build(now()->subDay());
        $this->assertTrue(collect($summary['action']['reports'])->contains(fn ($r) => $r['name'] === 'Summary Report Rentals' && $r['reason'] === 'safety'));
        $this->assertTrue($summary['has_content']);
        $html = (new \App\Mail\AdminDailySummaryMail($summary, 'fr'))->render();
        $this->assertStringContainsString('Problème de sécurité', $html);
    }
}

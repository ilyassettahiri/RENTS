<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Money figures in the seller dashboard (2026-12-02):
 * - a rental marked completed counts as paid (customers pay the company at pickup), and "Undo"
 *   puts the payment back as it was;
 * - "This month revenue" is compared with the same days of last month, not the whole month.
 */
class SellerMoneyFiguresTest extends RentsTestCase
{
    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_completing_a_rental_marks_it_paid_and_undo_restores_it(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $start = now()->subDays(3)->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'ending_today', $start, now()->setTime(18, 0), [
            'total' => 500, 'total_paid' => 100, 'payment_status' => 'deposit_paid',
        ]);

        $this->api('PATCH', "reservations/{$id}/status", ['status' => 'completed'], $seller)->assertOk();
        $row = DB::table('reservations')->where('id', $id)->first();
        $this->assertSame('paid', $row->payment_status);
        $this->assertEquals(500, (float) $row->total_paid);

        // "Undo" on the dashboard: back to ending_today, payment as before
        $this->api('PATCH', "reservations/{$id}/status", ['status' => 'ending_today'], $seller)->assertOk();
        $row = DB::table('reservations')->where('id', $id)->first();
        $this->assertSame('deposit_paid', $row->payment_status);
        $this->assertEquals(100, (float) $row->total_paid);
    }

    public function test_reopening_a_rental_that_was_already_paid_keeps_it_paid(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $start = now()->subDays(3)->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'ending_today', $start, now()->setTime(18, 0), [
            'total' => 300, 'total_paid' => 300, 'payment_status' => 'paid',
        ]);

        $this->api('PATCH', "reservations/{$id}/status", ['status' => 'completed'], $seller)->assertOk();
        $this->api('PATCH', "reservations/{$id}/status", ['status' => 'ending_today'], $seller)->assertOk();

        $row = DB::table('reservations')->where('id', $id)->first();
        $this->assertSame('paid', $row->payment_status);
        $this->assertEquals(300, (float) $row->total_paid);
    }

    public function test_cancelling_does_not_mark_paid(): void
    {
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $start = now()->addDays(10)->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', $start, $start->copy()->addDays(2));

        $this->api('PATCH', "reservations/{$id}/status", ['status' => 'canceled'], $seller)->assertOk();
        $this->assertSame('unpaid', DB::table('reservations')->where('id', $id)->value('payment_status'));
    }

    public function test_month_revenue_is_compared_with_the_same_days_of_last_month(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-02 12:00:00'));
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $guest = $this->makeUser('customer');
        $book = fn (string $created, float $total) => $this->makeBooking(
            $listing, $guest, 'completed', Carbon::parse($created), Carbon::parse($created)->addDay(),
            ['total' => $total, 'created_at' => Carbon::parse($created)]
        );

        $book('2026-12-01 10:00:00', 200);   // this month
        $book('2026-11-01 10:00:00', 100);   // same days last month
        $book('2026-11-02 20:00:00', 100);   // same days last month (end of 2 Nov counts)
        $book('2026-11-20 10:00:00', 5000);  // later in November: not compared

        $attributes = $this->api('GET', 'dashboards', [], $seller, true)->assertOk()->json('data.attributes');

        $this->assertEquals(200, (float) $attributes['totalRevenueThisMonth']);
        // 200 vs 200 on the same days = 0%, not -96% against the whole of November
        $this->assertEquals(0, (float) $attributes['revenueGrowthPercentage']);

        // Finances page: same days figure next to the whole of last month
        $finance = $this->api('GET', 'finance-overview', [], $seller)->assertOk()->json('data');
        $this->assertEquals(200, (float) $finance['this_month']);
        $this->assertEquals(200, (float) $finance['last_month_same_days']);
        $this->assertEquals(5200, (float) $finance['last_month']);
    }

    public function test_same_days_stop_at_the_end_of_a_shorter_last_month(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-31 12:00:00'));   // February has 28 days
        $seller = $this->makeUser('seller');
        $listing = $this->makeListing($this->makeStore($seller));
        $this->makeBooking($listing, $this->makeUser('customer'), 'completed', Carbon::parse('2026-02-28 10:00:00'),
            Carbon::parse('2026-03-01 10:00:00'), ['total' => 300, 'created_at' => Carbon::parse('2026-02-28 10:00:00')]);

        $finance = $this->api('GET', 'finance-overview', [], $seller)->assertOk()->json('data');
        $this->assertEquals(300, (float) $finance['last_month_same_days']);
    }
}

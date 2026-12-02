<?php

namespace App\Http\Controllers\Api\V2\Admin\FinanceC;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * GET finance-overview: the seller's real money figures for the dashboard's Finance page.
 *
 * The page used to show template content ("Sales $0", a "Facebook Ads / Google Ads" chart,
 * "Reservation by city: Casablanca, Rabat... 0%"). Revenue is counted exactly like the
 * dashboard home page (DashboardController): the amount paid, or the booking total when
 * nothing was paid online, for every booking that isn't canceled or rejected, by booking date.
 */
class FinanceOverviewController extends Controller
{
    // Same statuses as DashboardController's $revenueStatuses.
    private const REVENUE_STATUSES = [
        'pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue', 'completed',
    ];

    private const AMOUNT = 'COALESCE(NULLIF(reservations.total_paid, 0), reservations.total, 0)';

    public function index(Request $request)
    {
        $sellerId = $request->user()->id;
        $now = Carbon::now();

        $base = fn () => Reservation::where('reservations.seller_id', $sellerId)
            ->whereIn('reservations.status', self::REVENUE_STATUSES);

        $sumBetween = fn (Carbon $from, Carbon $to) => (float) $base()
            ->whereBetween('reservations.created_at', [$from, $to])
            ->sum(DB::raw(self::AMOUNT));

        $today = $sumBetween($now->copy()->startOfDay(), $now->copy()->endOfDay());
        $yesterday = $sumBetween($now->copy()->subDay()->startOfDay(), $now->copy()->subDay()->endOfDay());
        $thisMonth = $sumBetween($now->copy()->startOfMonth(), $now->copy()->endOfMonth());
        $lastMonthStart = $now->copy()->subMonthNoOverflow()->startOfMonth();
        $lastMonth = $sumBetween($lastMonthStart, $lastMonthStart->copy()->endOfMonth());
        // Same days of last month (1–2 Nov on 2 Dec), for "This month vs last month": comparing two
        // days with a whole month showed "-99%" at the start of every month (2026-12-02).
        $sameDayLastMonth = $lastMonthStart->copy()->addDays($now->day - 1)->endOfDay();
        $lastMonthEnd = $lastMonthStart->copy()->endOfMonth();
        $lastMonthSameDays = $sumBetween($lastMonthStart, $sameDayLastMonth->greaterThan($lastMonthEnd) ? $lastMonthEnd : $sameDayLastMonth);
        $thisYear = $sumBetween($now->copy()->startOfYear(), $now->copy()->endOfYear());

        $allTime = $base()->selectRaw('COUNT(*) as bookings, SUM(' . self::AMOUNT . ') as revenue')->first();
        $bookings = (int) ($allTime->bookings ?? 0);
        $revenue = (float) ($allTime->revenue ?? 0);

        $bookingsThisMonth = $base()
            ->whereBetween('reservations.created_at', [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()])
            ->count();

        // Revenue and bookings per month, current year
        $monthly = $base()
            ->whereYear('reservations.created_at', $now->year)
            ->selectRaw('MONTH(reservations.created_at) as month, COUNT(*) as bookings, SUM(' . self::AMOUNT . ') as revenue')
            ->groupBy('month')
            ->get()
            ->keyBy('month');
        $months = [];
        for ($m = 1; $m <= 12; $m++) {
            $months[] = [
                'month' => $m,
                'revenue' => round((float) ($monthly[$m]->revenue ?? 0), 2),
                'bookings' => (int) ($monthly[$m]->bookings ?? 0),
            ];
        }

        // By city (of the booked listing), all time
        $byCity = $base()
            ->join('listings', 'listings.id', '=', 'reservations.listing_id')
            ->selectRaw("COALESCE(NULLIF(listings.city, ''), '-') as city, COUNT(*) as bookings, SUM(" . self::AMOUNT . ') as revenue')
            ->groupBy('city')
            ->orderByDesc('revenue')
            ->limit(6)
            ->get()
            ->map(fn ($r) => [
                'city' => ucfirst((string) $r->city),
                'bookings' => (int) $r->bookings,
                'revenue' => round((float) $r->revenue, 2),
            ]);

        // Top earning listings, this year
        $topListings = $base()
            ->whereYear('reservations.created_at', $now->year)
            ->join('listings', 'listings.id', '=', 'reservations.listing_id')
            ->selectRaw('listings.id, listings.title, listings.picture, listings.city, COUNT(*) as bookings, SUM(' . self::AMOUNT . ') as revenue')
            ->groupBy('listings.id', 'listings.title', 'listings.picture', 'listings.city')
            ->orderByDesc('revenue')
            ->limit(5)
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'picture' => $r->picture,
                'city' => $r->city,
                'bookings' => (int) $r->bookings,
                'revenue' => round((float) $r->revenue, 2),
            ]);

        return response()->json([
            'data' => [
                'currency' => 'MAD',
                'today' => round($today, 2),
                'yesterday' => round($yesterday, 2),
                'this_month' => round($thisMonth, 2),
                'last_month' => round($lastMonth, 2),
                'last_month_same_days' => round($lastMonthSameDays, 2),
                'this_year' => round($thisYear, 2),
                'all_time' => round($revenue, 2),
                'bookings_all_time' => $bookings,
                'bookings_this_month' => $bookingsThisMonth,
                'average_booking' => $bookings ? round($revenue / $bookings, 2) : 0,
                'monthly' => $months,
                'by_city' => $byCity,
                'top_listings' => $topListings,
            ],
        ]);
    }
}

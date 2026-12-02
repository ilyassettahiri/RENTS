<?php

namespace App\Http\Controllers\Api\V2\Admin\DashboardC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

use App\Models\Listing;
use App\Models\Reservation;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;

class DashboardController extends JsonApiController
{
    /**
     * Display real-time operational analytics and KPI benchmarks for the vendor dashboard.
     */
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json(['error' => 'Unauthenticated.'], 401);
        }

        $now = Carbon::now();
        $today = Carbon::today();
        $lastMonthDate = $now->copy()->subMonth();

        // 🟢 1. Active Reservations Count (Currently ongoing rentals)
        $activeReservationsCount = Reservation::where('seller_id', $user->id)
            ->where('status', 'active')
            ->count();



        // ⏳ 2. Upcoming Reservations Count (Scheduled to start in the future)
        $upcomingReservationsCount = Reservation::where('seller_id', $user->id)
        ->where('status', 'upcoming')
        ->count();

        // 🔔 3. Ending Today Reservations Count (Checking out today)
        $endingTodayReservationsCount = Reservation::where('seller_id', $user->id)
            ->where('status', 'ending_today')
            ->count();

        // 📊 Today's and Monthly total counts
        $totalReservationsToday = Reservation::where('seller_id', $user->id)
            ->whereDate('created_at', $today)
            ->count();

        $totalReservationsThisMonth = Reservation::where('seller_id', $user->id)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->count();

        // 💰 Revenue calculations

        $revenueStatuses = [
            'pending',
            'upcoming',
            'starting_today',
            'active',
            'ending_today',
            'overdue',
            'completed'
        ];


        $yesterday = Carbon::yesterday();

        $totalRevenueToday = (float) Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereDate('created_at', $today)
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        $totalRevenueYesterday = (float) Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereDate('created_at', $yesterday)
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));





        // 1. Today Revenue Query
        $todayQuery = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereDate('created_at', $today);

        $totalRevenueToday = (float) (clone $todayQuery)->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        // 2. Yesterday Revenue Query
        $yesterdayQuery = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereDate('created_at', $yesterday);

        $totalRevenueYesterday = (float) (clone $yesterdayQuery)->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));




        // 4. Growth calculation
        $dailyRevenueGrowthPercentage = 0;

        if ($totalRevenueYesterday > 0) {
            // Formula: ((Today - Yesterday) / Yesterday) * 100
            $dailyRevenueGrowthPercentage = (($totalRevenueToday - $totalRevenueYesterday) / $totalRevenueYesterday) * 100;
        } else if ($totalRevenueToday > 0) {
            // Yesterday was 0 DH, Today is > 0 DH -> 100% growth
            $dailyRevenueGrowthPercentage = 100;
        }



        $totalRevenueThisMonth = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        // Same days of last month (1 Nov – 2 Nov on 2 Dec), not the whole month: comparing two days
        // with a full month showed "-99%" in red at the start of every month (2026-12-02).
        $lastMonthStart = $now->copy()->startOfMonth()->subMonthNoOverflow();
        $lastMonthSameDay = $lastMonthStart->copy()->addDays($now->day - 1)->endOfDay();
        if ($lastMonthSameDay->greaterThan($lastMonthStart->copy()->endOfMonth())) {
            $lastMonthSameDay = $lastMonthStart->copy()->endOfMonth();
        }
        $totalRevenueLastMonth = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereBetween('created_at', [$lastMonthStart, $lastMonthSameDay])
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        // 📈 Monthly Revenue Growth Rate (%)
        $revenueGrowthPercentage = 0;
        if ($totalRevenueLastMonth > 0) {
            $revenueGrowthPercentage = (($totalRevenueThisMonth - $totalRevenueLastMonth) / $totalRevenueLastMonth) * 100;
        } else if ($totalRevenueThisMonth > 0) {
            $revenueGrowthPercentage = 100;
        }

        // 📈 Daily Breakdown: Current Month
        $currentMonthReservations = Reservation::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('seller_id', $user->id)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        // 📈 Daily Breakdown: Last Month
        $lastMonthReservations = Reservation::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('seller_id', $user->id)
            ->whereYear('created_at', $lastMonthDate->year)
            ->whereMonth('created_at', $lastMonthDate->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        // 🏆 Top 5 listings
        $listings = Listing::where('user_id', $user->id)
            ->whereHas('reservations', function ($query) use ($user, $now) {
                $query->where('seller_id', $user->id)
                      ->whereYear('created_at', $now->year)
                      ->whereMonth('created_at', $now->month);
            })
            ->withCount(['reservations as booking_count' => function ($query) use ($user, $now) {
                $query->where('seller_id', $user->id)
                      ->whereYear('created_at', $now->year)
                      ->whereMonth('created_at', $now->month);
            }])
            ->orderBy('booking_count', 'desc')
            ->limit(5)
            ->get();

        if ($listings->isEmpty()) {
            $listings = Listing::where('user_id', $user->id)->limit(5)->get();
        }

        return response()->json([
            'data' => [
                'type' => 'dashboards',
                'id' => (string) $user->id,
                'attributes' => [
                    // Status KPI Counts
                    'activeReservationsCount'      => $activeReservationsCount,
                    'upcomingReservationsCount'    => $upcomingReservationsCount,
                    'endingTodayReservationsCount' => $endingTodayReservationsCount,

                    // Operational Summaries
                    'totalReservationsToday'     => $totalReservationsToday,
                    'totalReservationsThisMonth' => $totalReservationsThisMonth,

                    // Revenue Metrics & Growth
                    'totalRevenueToday'          => (float) $totalRevenueToday,
                    'totalRevenueYesterday'        => (float) $totalRevenueYesterday,
                    'dailyRevenueGrowthPercentage' => round($dailyRevenueGrowthPercentage, 1),
                    'totalRevenueThisMonth'      => (float) $totalRevenueThisMonth,
                    'totalRevenueLastMonth'      => (float) $totalRevenueLastMonth,
                    'revenueGrowthPercentage'    => round($revenueGrowthPercentage, 1),

                    // Chart Data
                    'currentMonthReservationHistory' => $currentMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => (int) $r->count,
                    ]),
                    'lastMonthReservationHistory' => $lastMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => (int) $r->count,
                    ]),

                    // Top Listings
                    'topListingsThisMonths' => $listings->map(fn($l) => [
                        'id'            => (string) $l->id,
                        'title'         => $l->title,
                        'booking_count' => (int) ($l->booking_count ?? 0),
                        'price'         => (float) ($l->price ?? 0),
                        'currency'      => $l->currency ?? 'DH',
                        'status'        => $l->status ?? 'pending',
                        'picture'       => $l->picture,
                        'category'      => $l->category,
                        'city'          => $l->city,
                        'per'           => $l->per,
                    ])
                ],
            ]
        ]);
    }
}

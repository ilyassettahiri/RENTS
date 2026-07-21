<?php

namespace App\Http\Controllers\Api\V2\Admin\DashboardC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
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

        // 📊 Today's reservation velocity for this seller
        $totalReservationsToday = Reservation::where('seller_id', $user->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $totalReservationsThisMonth = Reservation::where('seller_id', $user->id)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->count();

        // 💰 Allowed statuses that count towards active business revenue
        $revenueStatuses = ['paid', 'completed', 'active', 'pending', 'boosted', 'checking out'];

        // 💰 Revenue calculations: Sum total_paid if non-zero, otherwise fall back to 'total' column
        $totalRevenueToday = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereDate('created_at', Carbon::today())
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        $totalRevenueThisMonth = Reservation::where('seller_id', $user->id)
            ->whereIn('status', $revenueStatuses)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->sum(DB::raw('COALESCE(NULLIF(total_paid, 0), total, 0)'));

        // 📈 Daily Breakdown: Current Month
        $currentMonthReservations = Reservation::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('seller_id', $user->id)
            ->whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        // 📈 Daily Breakdown: Last Month
        $lastMonthDate = $now->copy()->subMonth();
        $lastMonthReservations = Reservation::selectRaw('DATE(created_at) as date, COUNT(*) as count')
            ->where('seller_id', $user->id)
            ->whereYear('created_at', $lastMonthDate->year)
            ->whereMonth('created_at', $lastMonthDate->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        // 🗓️ Monthly Breakdown: Current Year
        $reservationsPerMonthThisYear = Reservation::selectRaw('MONTH(created_at) as month, COUNT(*) as count')
            ->where('seller_id', $user->id)
            ->whereYear('created_at', $now->year)
            ->groupBy(DB::raw('MONTH(created_at)'))
            ->get();

        // 🏆 Top 5 listings owned by this user (listings.user_id = $user->id)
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

        // Fallback: Default to standard vendor catalog if no bookings occurred this month
        if ($listings->isEmpty()) {
            $listings = Listing::where('user_id', $user->id)->limit(5)->get();
        }

        return response()->json([
            'data' => [
                'type' => 'dashboards',
                'id' => (string) $user->id,
                'attributes' => [
                    'totalReservationsToday'     => $totalReservationsToday,
                    'totalReservationsThisMonth' => $totalReservationsThisMonth,
                    'totalRevenueToday'          => (float) $totalRevenueToday,
                    'totalRevenueThisMonth'      => (float) $totalRevenueThisMonth,

                    'currentMonthReservationHistory' => $currentMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => (int) $r->count,
                    ]),

                    'lastMonthReservationHistory' => $lastMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => (int) $r->count,
                    ]),

                    'reservationsPerMonthThisYear' => $reservationsPerMonthThisYear->map(fn($r) => [
                        'month' => (int) $r->month,
                        'count' => (int) $r->count,
                    ]),

                    'topListingsThisMonths' => $listings->map(fn($l) => [
                        'id'         => (string) $l->id,
                        'title'      => $l->title,
                        'booking_count' => (int) ($l->booking_count ?? 0),
                        'price'      => (float) ($l->price ?? 0),
                        'currency'   => $l->currency ?? 'DH',
                        'status'     => $l->status ?? 'pending',
                        'picture'    => $l->picture,
                        'category'   => $l->category,
                        'city'       => $l->city,
                        'per'        => $l->per,
                    ])
                ],
            ]
        ]);
    }
}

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
    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();

        // 📊 Today's absolute reservation velocity count
        $totalReservationsToday = Reservation::where('user_id', $user->id)
            ->whereDate('created_at', Carbon::today())
            ->count();

        $totalReservationsThisMonth = Reservation::where('user_id', $user->id)
            ->whereYear('created_at', Carbon::now()->year)
            ->whereMonth('created_at', Carbon::now()->month)
            ->count();

        // 💰 Dynamic Revenue Aggregations using server-calculated reservation rows
        $totalRevenueToday = Reservation::where('user_id', $user->id)
            ->whereDate('created_at', Carbon::today())
            ->sum('total');

        $totalRevenueThisMonth = Reservation::where('user_id', $user->id)
            ->whereYear('created_at', Carbon::now()->year)
            ->whereMonth('created_at', Carbon::now()->month)
            ->sum('total');

        // 📈 Timeline History Tracking
        $currentMonthReservations = Reservation::select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->where('user_id', $user->id)
            ->whereYear('created_at', Carbon::now()->year)
            ->whereMonth('created_at', Carbon::now()->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        $lastMonthReservations = Reservation::select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->where('user_id', $user->id)
            ->whereYear('created_at', Carbon::now()->year)
            ->whereMonth('created_at', Carbon::now()->subMonth()->month)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get();

        $reservationsPerMonthThisYear = Reservation::select(DB::raw('MONTH(created_at) as month'), DB::raw('COUNT(*) as count'))
            ->where('user_id', $user->id)
            ->whereYear('created_at', Carbon::now()->year)
            ->groupBy(DB::raw('MONTH(created_at)'))
            ->get();

        // 🏆 Top 5 listings based on actual booking metrics this month (MySQL Strict Compliant)
        $listings = Listing::where('user_id', $user->id)
            ->whereHas('reservations', function ($query) {
                $query->whereYear('created_at', Carbon::now()->year)
                      ->whereMonth('created_at', Carbon::now()->month);
            })
            ->withCount(['reservations as booking_count' => function ($query) {
                $query->whereYear('created_at', Carbon::now()->year)
                      ->whereMonth('created_at', Carbon::now()->month);
            }])
            ->orderBy('booking_count', 'desc')
            ->limit(5)
            ->get();

        // Fallback safety layer: If no reservations exist this month yet, return standard inventory items
        if ($listings->isEmpty()) {
            $listings = Listing::where('user_id', $user->id)->limit(5)->get();
        }

        return response()->json([
            'data' => [
                'type' => 'dashboards',
                'id' => $user->id,
                'attributes' => [
                    'totalReservationsToday'     => $totalReservationsToday,
                    'totalReservationsThisMonth' => $totalReservationsThisMonth,
                    'totalRevenueToday'          => (float)$totalRevenueToday,
                    'totalRevenueThisMonth'      => (float)$totalRevenueThisMonth,

                    'currentMonthReservationHistory' => $currentMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => $r->count,
                    ]),

                    'lastMonthReservationHistory' => $lastMonthReservations->map(fn($r) => [
                        'date'  => $r->date,
                        'count' => $r->count,
                    ]),

                    'reservationsPerMonthThisYear' => $reservationsPerMonthThisYear->map(fn($r) => [
                        'month' => $r->month,
                        'count' => $r->count,
                    ]),

                    'topListingsThisMonths' => $listings->map(fn($l) => [
                        'id'         => $l->id,
                        'title'      => $l->title,
                        'price'      => $l->price,
                        'currency'   => $l->currency ?? 'dh',
                        'status'     => $l->status ?? 'Active',
                        'picture'    => $l->picture,
                        'category'   => $l->category,
                    ])
                ],
            ]
        ]);
    }
}

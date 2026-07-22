<?php

namespace App\Http\Controllers\Api\V2\Admin\AnalyticsC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use LaravelJsonApi\Contracts\Store\Store;
use LaravelJsonApi\Contracts\Routing\Route as JsonApiRoute;
use Illuminate\Support\Facades\Log;

use App\Models\Reservation;
use App\Models\Listing;
use App\Models\Review;
use App\Models\Customer;


class AnalyticsController extends JsonApiController
{

    public function index(JsonApiRoute $route, Store $store)
    {
        $user = Auth::user();
        $sellerId = $user->id;

        // 1. Revenue & Reservation Metrics
        $reservationsQuery = Reservation::where('seller_id', $sellerId);

        $totalEarned = (float) (clone $reservationsQuery)
            ->whereIn('status', ['completed', 'paid', 'active'])
            ->sum('total_paid');

        $totalReservations = (clone $reservationsQuery)->count();
        $activeReservations = (clone $reservationsQuery)->where('status', 'active')->count();
        $completedReservations = (clone $reservationsQuery)->where('status', 'completed')->count();
        $pendingReservations = (clone $reservationsQuery)->where('status', 'pending')->count();
        $cancelledReservations = (clone $reservationsQuery)->where('status', 'cancelled')->count();

        // 2. Listing Inventory Metrics
        $listingsQuery = Listing::where('user_id', $sellerId);
        $totalListings = (clone $listingsQuery)->count();
        $activeListings = (clone $listingsQuery)->where('status', 'active')->count();

        // 3. Review Ratings & Moderation
        $reviewsQuery = Review::where('seller_id', $sellerId);
        $totalReviews = (clone $reviewsQuery)->count();
        $averageRating = (float) ((clone $reviewsQuery)->avg('rating') ?? 0);
        $approvedReviews = (clone $reviewsQuery)->where('status', 'approved')->count();

        // 4. Renter Demographics (Nationality Distribution)
        $nationalityStats = Customer::where('seller_id', $sellerId)
            ->whereNotNull('nationality')
            ->where('nationality', '!=', '')
            ->select('nationality', DB::raw('count(*) as count'))
            ->groupBy('nationality')
            ->orderBy('count', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'nationality' => $item->nationality,
                    'count' => (int) $item->count,
                ];
            });

        // 5. Monthly Revenue Chart Data (Current Year)
        $monthlyRevenue = Reservation::where('seller_id', $sellerId)
            ->whereIn('status', ['completed', 'paid', 'active'])
            ->whereYear('created_at', date('Y'))
            ->select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw('SUM(total_paid) as total')
            )
            ->groupBy('month')
            ->pluck('total', 'month')
            ->toArray();

        $revenueChartMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $revenueChartData = [];
        for ($m = 1; $m <= 12; $m++) {
            $revenueChartData[] = (float) ($monthlyRevenue[$m] ?? 0);
        }

        return response()->json([
            'data' => [
                'type' => 'analytics',
                'id' => (string) $sellerId,
                'attributes' => [
                    'financials' => [
                        'total_earned' => $totalEarned,
                        'currency' => 'MAD',
                    ],
                    'reservations' => [
                        'total' => $totalReservations,
                        'active' => $activeReservations,
                        'completed' => $completedReservations,
                        'pending' => $pendingReservations,
                        'cancelled' => $cancelledReservations,
                    ],
                    'listings' => [
                        'total' => $totalListings,
                        'active' => $activeListings,
                    ],
                    'reviews' => [
                        'total' => $totalReviews,
                        'average_rating' => round($averageRating, 1),
                        'approved' => $approvedReviews,
                    ],
                    'demographics' => [
                        'nationalities' => $nationalityStats,
                    ],
                    'charts' => [
                        'revenue' => [
                            'labels' => $revenueChartMonths,
                            'datasets' => [
                                [
                                    'label' => 'Monthly Revenue (MAD)',
                                    'data' => $revenueChartData,
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }
}

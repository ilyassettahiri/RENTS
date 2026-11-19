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

        // "Earned" = rentals that have started or finished. The amount is counted like the
        // dashboard home page: what was paid, or the booking total when nothing was paid online.
        // (It used to add up total_paid only, the online advance, which is usually 0, so it
        // showed e.g. 400 MAD while the home page showed 8,280 DH for one month.)
        $earnedStatuses = ['active', 'ending_today', 'overdue', 'completed', 'paid'];
        $amount = 'COALESCE(NULLIF(total_paid, 0), total, 0)';
        $totalEarned = (float) (clone $reservationsQuery)
            ->whereIn('status', $earnedStatuses)
            ->sum(DB::raw($amount));

        // Same counting as the customers list and Finances: canceled / rejected bookings are not
        // bookings (this said 17 where the other pages said 15). "Active" = vehicles out now.
        $totalReservations = (clone $reservationsQuery)->whereNotIn('status', ['canceled', 'cancelled', 'rejected'])->count();
        $activeReservations = (clone $reservationsQuery)->whereIn('status', ['active', 'ending_today', 'overdue'])->count();
        $completedReservations = (clone $reservationsQuery)->where('status', 'completed')->count();
        $pendingReservations = (clone $reservationsQuery)->where('status', 'pending')->count();
        // Reservations are saved as "canceled" (see ReservationController::updateStatus); this
        // only counted "cancelled", so it always showed 0.
        $cancelledReservations = (clone $reservationsQuery)->whereIn('status', ['canceled', 'cancelled'])->count();

        // 2. Listing Inventory Metrics
        $listingsQuery = Listing::where('user_id', $sellerId);
        $totalListings = (clone $listingsQuery)->count();
        $activeListings = (clone $listingsQuery)->where('status', 'active')->count();

        // 3. Review Ratings & Moderation
        $reviewsQuery = Review::where('seller_id', $sellerId);
        $totalReviews = (clone $reviewsQuery)->count();
        $averageRating = (float) ((clone $reviewsQuery)->avg('rating') ?? 0);
        $approvedReviews = (clone $reviewsQuery)->where('status', 'published')->count(); // the enum has no 'approved'

        // 4. Renter Demographics (Nationality Distribution)
        // Country names and nationalities typed differently ("Morocco" / "Moroccan" / "morocco")
        // are merged into one line.
        $nationalityStats = Customer::where('seller_id', $sellerId)
            ->whereNotNull('nationality')
            ->where('nationality', '!=', '')
            ->select('nationality', DB::raw('count(*) as count'))
            ->groupBy('nationality')
            ->get()
            ->groupBy(fn ($item) => self::normalizeNationality($item->nationality))
            ->map(fn ($items, $nationality) => [
                'nationality' => $nationality,
                'count' => (int) $items->sum('count'),
            ])
            ->sortByDesc('count')
            ->take(5)
            ->values();

        // 5. Monthly Revenue Chart Data (Current Year)
        $monthlyRevenue = Reservation::where('seller_id', $sellerId)
            ->whereIn('status', $earnedStatuses)
            ->whereYear('created_at', date('Y'))
            ->select(
                DB::raw('MONTH(created_at) as month'),
                DB::raw("SUM($amount) as total")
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

    /** "morocco" / "Morocco" / "Moroccan" -> "Moroccan"; unknown values are kept, capitalised. */
    private static function normalizeNationality(?string $value): string
    {
        $v = strtolower(trim((string) $value));
        $map = [
            'morocco' => 'Moroccan', 'moroccan' => 'Moroccan', 'maroc' => 'Moroccan', 'marocain' => 'Moroccan', 'marocaine' => 'Moroccan',
            'france' => 'French', 'french' => 'French', 'française' => 'French', 'francais' => 'French', 'français' => 'French',
            'germany' => 'German', 'german' => 'German', 'deutschland' => 'German', 'allemagne' => 'German',
            'united kingdom' => 'British', 'uk' => 'British', 'england' => 'British', 'british' => 'British', 'great britain' => 'British', 'english' => 'British',
            'spain' => 'Spanish', 'spanish' => 'Spanish', 'espagne' => 'Spanish',
            'italy' => 'Italian', 'italian' => 'Italian', 'italie' => 'Italian',
            'netherlands' => 'Dutch', 'holland' => 'Dutch', 'dutch' => 'Dutch', 'pays-bas' => 'Dutch',
            'belgium' => 'Belgian', 'belgian' => 'Belgian', 'belgique' => 'Belgian',
            'portugal' => 'Portuguese', 'portuguese' => 'Portuguese',
            'united states' => 'American', 'usa' => 'American', 'us' => 'American', 'american' => 'American',
            'canada' => 'Canadian', 'canadian' => 'Canadian',
            'switzerland' => 'Swiss', 'swiss' => 'Swiss', 'suisse' => 'Swiss',
            'ireland' => 'Irish', 'irish' => 'Irish',
            'sweden' => 'Swedish', 'swedish' => 'Swedish',
            'norway' => 'Norwegian', 'norwegian' => 'Norwegian',
            'denmark' => 'Danish', 'danish' => 'Danish',
            'poland' => 'Polish', 'polish' => 'Polish',
            'australia' => 'Australian', 'australian' => 'Australian',
            'algeria' => 'Algerian', 'algerian' => 'Algerian',
            'tunisia' => 'Tunisian', 'tunisian' => 'Tunisian',
            // two-letter country codes
            'ma' => 'Moroccan', 'fr' => 'French', 'de' => 'German', 'gb' => 'British', 'es' => 'Spanish',
            'it' => 'Italian', 'nl' => 'Dutch', 'be' => 'Belgian', 'pt' => 'Portuguese', 'ca' => 'Canadian',
            'ch' => 'Swiss', 'ie' => 'Irish', 'se' => 'Swedish', 'no' => 'Norwegian', 'dk' => 'Danish',
            'pl' => 'Polish', 'au' => 'Australian', 'dz' => 'Algerian', 'tn' => 'Tunisian',
        ];
        return $map[$v] ?? ucwords($v);
    }
}

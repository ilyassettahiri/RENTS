<?php

namespace App\Http\Controllers\Api\V2\Admin\ListingC;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;

/**
 * GET seller-listings/tips: what to fix on each of the seller's listings so it gets more
 * bookings on rents.ma (photos, description, address, price, title, no recent bookings).
 * Read-only. Only listings with something to fix are returned, worst first.
 *
 * Issue codes (the dashboard translates them):
 *   no_photos, few_photos, short_description, no_address, no_price, short_title,
 *   copy_title (a duplicated listing that still has "(copy)" in its title), no_bookings_90d
 */
class ListingTipsController extends Controller
{
    private const MIN_PHOTOS = 3;
    private const MIN_DESCRIPTION = 150; // characters of text, without HTML
    private const MIN_TITLE = 15;

    // How much each issue costs (out of 100)
    private const WEIGHTS = [
        'no_photos' => 35,
        'few_photos' => 15,
        'short_description' => 15,
        'no_address' => 10,
        'no_price' => 25,
        'short_title' => 5,
        'copy_title' => 15,
        'no_bookings_90d' => 10,
    ];

    public function index(Request $request)
    {
        $user = $request->user();

        $listings = Listing::query()
            ->where('user_id', $user->id)
            ->whereNotIn('status', ['archived'])
            ->withCount([
                'listingsimg as photos_count',
                'reservations as recent_bookings_count' => fn ($q) => $q
                    ->where('created_at', '>=', now()->subDays(90))
                    ->whereNotIn('status', ['canceled', 'cancelled', 'rejected']),
            ])
            ->get(['id', 'title', 'status', 'picture', 'price', 'description', 'address', 'city', 'created_at']);

        $out = [];
        foreach ($listings as $l) {
            $issues = [];
            if ((int) $l->photos_count === 0) {
                $issues[] = 'no_photos';
            } elseif ($l->photos_count < self::MIN_PHOTOS) {
                $issues[] = 'few_photos';
            }

            $text = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $l->description), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
            if (mb_strlen($text) < self::MIN_DESCRIPTION) $issues[] = 'short_description';

            if (trim((string) $l->address) === '' && trim((string) $l->city) === '') $issues[] = 'no_address';
            if ((float) $l->price <= 0) $issues[] = 'no_price';

            $title = trim((string) $l->title);
            if (preg_match('/\(copy\)\s*$/i', $title)) {
                $issues[] = 'copy_title';
            } elseif (mb_strlen($title) < self::MIN_TITLE) {
                $issues[] = 'short_title';
            }

            // Only for listings that are visible and old enough to have had a chance
            if ($l->status === 'active' && $l->created_at && $l->created_at->lt(now()->subDays(30)) && (int) $l->recent_bookings_count === 0) {
                $issues[] = 'no_bookings_90d';
            }

            if (!$issues) continue;

            $score = max(0, 100 - array_sum(array_map(fn ($i) => self::WEIGHTS[$i], $issues)));
            $out[] = [
                'id' => (string) $l->id,
                'title' => $l->title,
                'status' => $l->status,
                'picture' => $l->picture,
                'photos' => (int) $l->photos_count,
                'description_length' => mb_strlen($text),
                'score' => $score,
                'issues' => $issues,
            ];
        }

        usort($out, fn ($a, $b) => $a['score'] <=> $b['score']);

        return response()->json([
            'data' => $out,
            'meta' => [
                'listings' => $listings->count(),
                'with_issues' => count($out),
                'min_photos' => self::MIN_PHOTOS,
                'min_description' => self::MIN_DESCRIPTION,
            ],
        ]);
    }
}

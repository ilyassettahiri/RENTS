<?php

namespace App\Http\Middleware;

use App\Models\Listing;
use App\Models\Onlinestore;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * On public routes, hide listings a seller has paused (status not in Listing::PUBLIC_STATUSES)
 * from every listing query in the request: home, search, category and store pages, "recent
 * listings", relations... Before, the public site ignored the status entirely, so a paused
 * listing could still be found and booked.
 *
 * A listing's own page and the checkout look the listing up with
 * withoutGlobalScope(HidePausedListings::SCOPE), so a paused listing's page still opens
 * (old links, Google) and says it is unavailable, and booking it is refused clearly.
 *
 * STORE_SCOPE (phase 3A): listings of a store that isn't approved yet (a new company waiting for
 * review, or a rejected / suspended one) and the store itself are left out of public pages too.
 * Listing pages keep this scope, so such a listing answers 404 rather than "unavailable": it was
 * never public. Bookings still show their listing (Reservation::listing ignores both scopes).
 *
 * Phase 3B: a store whose subscription ended more than the grace days ago is treated like a paused
 * listing (SCOPE): left out of lists and searches, while its listing pages still open and say
 * "unavailable" (better for Google than a 404 while the company renews). The store itself leaves
 * the store lists until it pays.
 */
class HidePausedListings
{
    public const SCOPE = 'publicly_visible';
    public const STORE_SCOPE = 'store_approved';

    public function handle(Request $request, Closure $next)
    {
        Listing::addGlobalScope(self::SCOPE, function (Builder $query) {
            $table = $query->getModel()->getTable();
            $query->where(fn ($q) => $q->whereNull($table . '.admin_status')->orWhere($table . '.admin_status', '!=', Listing::ADMIN_SUSPENDED))
                ->whereIn($table . '.status', Listing::PUBLIC_STATUSES)
                ->whereIn(
                    $query->getModel()->getTable() . '.onlinestore_id',
                    Onlinestore::whereSubscriptionLive(DB::table('onlinestores')->select('onlinestores.id'))
                );
        });

        Listing::addGlobalScope(self::STORE_SCOPE, function (Builder $query) {
            $query->whereIn(
                $query->getModel()->getTable() . '.onlinestore_id',
                DB::table('onlinestores')->select('id')->where('admin_status', Onlinestore::APPROVED)
            );
        });

        Onlinestore::addGlobalScope(self::STORE_SCOPE, function (Builder $query) {
            $query->where($query->getModel()->getTable() . '.admin_status', Onlinestore::APPROVED);
            Onlinestore::whereSubscriptionLive($query, $query->getModel()->getTable());
        });

        return $next($request);
    }
}

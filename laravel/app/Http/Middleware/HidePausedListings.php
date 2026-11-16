<?php

namespace App\Http\Middleware;

use App\Models\Listing;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * On public routes, hide listings a seller has paused (status not in Listing::PUBLIC_STATUSES)
 * from every listing query in the request: home, search, category and store pages, "recent
 * listings", relations... Before, the public site ignored the status entirely, so a paused
 * listing could still be found and booked.
 *
 * A listing's own page and the checkout look the listing up with
 * withoutGlobalScope(HidePausedListings::SCOPE), so a paused listing's page still opens
 * (old links, Google) and says it is unavailable, and booking it is refused clearly.
 */
class HidePausedListings
{
    public const SCOPE = 'publicly_visible';

    public function handle(Request $request, Closure $next)
    {
        Listing::addGlobalScope(self::SCOPE, function (Builder $query) {
            $query->whereIn($query->getModel()->getTable() . '.status', Listing::PUBLIC_STATUSES);
        });

        return $next($request);
    }
}

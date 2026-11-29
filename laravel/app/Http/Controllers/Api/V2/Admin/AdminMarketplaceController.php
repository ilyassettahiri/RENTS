<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Models\Onlinestore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Marketplace-wide lists for the admin dashboard (admin.rents.ma), super-admin only:
 *   GET   admin/bookings   ?store=&customer=&status=&from=&to=&q=&page=   all bookings, every company
 *   GET   admin/customers  ?q=&page=                            customer accounts + bookings
 *   GET   admin/reviews    ?status=&store=&page=                all reviews
 *   PATCH admin/reviews/{id}/status  {status: published|hidden} hide / show a review
 * The store-level endpoints only return the signed-in account's own data; these read everything.
 * Paginated (25 per page), a fixed number of queries per page.
 */
class AdminMarketplaceController extends Controller
{
    private const PER_PAGE = 25;
    private const BOOKING_STATUSES = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue', 'completed', 'canceled', 'rejected'];

    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    private function meta($paginator): array
    {
        return [
            'page' => $paginator->currentPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
            'last_page' => $paginator->lastPage(),
        ];
    }

    private function stores(): array
    {
        return DB::table('onlinestores')->orderBy('name')->get(['id', 'name'])
            ->map(fn ($s) => ['id' => (string) $s->id, 'name' => $s->name])->all();
    }

    public function bookings(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate([
            'store' => 'nullable|integer',
            'customer' => 'nullable|integer',   // customer account (users.id): their own bookings only
            'status' => 'nullable|in:' . implode(',', self::BOOKING_STATUSES),
            'from' => 'nullable|date',
            'to' => 'nullable|date',
            'q' => 'nullable|string|max:100',
            'page' => 'nullable|integer|min:1',
        ]);

        $page = DB::table('reservations as r')
            ->leftJoin('listings as l', 'l.id', '=', 'r.listing_id')
            // Older bookings have no store id: their store is the listing's
            ->leftJoin('onlinestores as s', 's.id', '=', DB::raw('COALESCE(r.onlinestore_id, l.onlinestore_id)'))
            ->when($f['store'] ?? null, fn ($q, $v) => $q->whereRaw('COALESCE(r.onlinestore_id, l.onlinestore_id) = ?', [(int) $v]))
            ->when($f['customer'] ?? null, fn ($q, $v) => $q->where('r.user_id', $v))
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('r.status', $v))
            ->when($f['from'] ?? null, fn ($q, $v) => $q->where('r.reservationstart', '>=', $v))
            ->when($f['to'] ?? null, fn ($q, $v) => $q->where('r.reservationstart', '<', \Illuminate\Support\Carbon::parse($v)->addDay()))
            ->when($f['q'] ?? null, function ($q, $v) {
                $like = '%' . $v . '%';
                $q->where(fn ($w) => $w->where('r.name', 'like', $like)->orWhere('r.email', 'like', $like)
                    ->orWhere('r.phone', 'like', $like)->orWhere('l.title', 'like', $like)
                    ->orWhere('r.id', ctype_digit($v) ? (int) $v : 0));
            })
            ->orderByDesc('r.created_at')
            ->orderByDesc('r.id')
            ->select('r.id', 'r.created_at', 'r.reservationstart', 'r.reservationsend', 'r.status', 'r.payment_status',
                'r.total', 'r.total_paid', 'r.name', 'r.email', 'r.phone', 'r.nationality',
                'l.title as listing_title', 'l.category', 'l.url as listing_url', 's.id as store_id', 's.name as store_name')
            ->paginate(self::PER_PAGE);

        return response()->json([
            'data' => collect($page->items())->map(fn ($b) => [
                'id' => (string) $b->id,
                'created_at' => $b->created_at,
                'start' => $b->reservationstart,
                'end' => $b->reservationsend,
                'status' => $b->status,
                'payment_status' => $b->payment_status,
                'total' => (float) $b->total,
                'total_paid' => (float) $b->total_paid,
                'customer' => ['name' => $b->name, 'email' => $b->email, 'phone' => $b->phone, 'nationality' => $b->nationality],
                'listing' => ['title' => $b->listing_title, 'category' => $b->category, 'url' => $b->listing_url],
                'store' => ['id' => $b->store_id ? (string) $b->store_id : null, 'name' => $b->store_name],
            ])->values(),
            'meta' => $this->meta($page) + [
                'statuses' => self::BOOKING_STATUSES,
                'stores' => $this->stores(),
            ],
        ]);
    }

    /**
     * GET admin/sellers ?q=&store=with|without&page=  store accounts (role seller): their store,
     * listings, bookings received. "without": signed up but never created a store.
     */
    public function sellers(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate([
            'q' => 'nullable|string|max:100',
            'store' => 'nullable|in:with,without',
            'page' => 'nullable|integer|min:1',
        ]);

        $listings = DB::table('listings')->whereNull('deleted_at')->groupBy('user_id')
            ->selectRaw('user_id, count(*) as total, sum(case when status in (?, ?) then 1 else 0 end) as active', ['active', 'rented']);
        $bookings = DB::table('reservations')->groupBy('seller_id')
            ->selectRaw('seller_id, count(*) as total, max(created_at) as last_at');

        $page = DB::table('users as u')
            ->join('model_has_roles as mr', 'mr.model_id', '=', 'u.id')
            ->join('roles', 'roles.id', '=', 'mr.role_id')
            ->where('roles.name', 'seller')
            ->leftJoin('onlinestores as s', 's.user_id', '=', 'u.id')
            ->leftJoinSub($listings, 'l', 'l.user_id', '=', 'u.id')
            ->leftJoinSub($bookings, 'b', 'b.seller_id', '=', 'u.id')
            ->when(($f['store'] ?? null) === 'with', fn ($q) => $q->whereNotNull('s.id'))
            ->when(($f['store'] ?? null) === 'without', fn ($q) => $q->whereNull('s.id'))
            ->when($f['q'] ?? null, function ($q, $v) {
                $like = '%' . $v . '%';
                $q->where(fn ($w) => $w->where('u.name', 'like', $like)->orWhere('u.email', 'like', $like)
                    ->orWhere('u.phone_number', 'like', $like)->orWhere('s.name', 'like', $like));
            })
            ->orderByDesc('u.created_at')
            ->orderByDesc('u.id')
            ->select('u.id', 'u.name', 'u.email', 'u.phone_number', 'u.created_at', 'u.email_verified_at', 'u.status', 'u.last_login_at',
                's.id as store_id', 's.name as store_name', 's.url as store_url', 's.admin_status', 's.subscription_status', 's.subscription_ends_at',
                DB::raw('coalesce(l.total, 0) as listings_total'), DB::raw('coalesce(l.active, 0) as listings_active'),
                DB::raw('coalesce(b.total, 0) as bookings_total'), 'b.last_at as last_booking_at')
            ->paginate(self::PER_PAGE);

        return response()->json([
            'data' => collect($page->items())->map(fn ($u) => [
                'id' => (string) $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone_number,
                'created_at' => $u->created_at,
                'email_verified' => (bool) $u->email_verified_at,
                // Account status (suspended / banned = blocked) and last sign-in
                'blocked' => in_array($u->status, \App\Models\User::BLOCKED_STATUSES, true),
                'status' => $u->status,
                'last_login_at' => $u->last_login_at,
                'store' => $u->store_id ? [
                    'id' => (string) $u->store_id,
                    'name' => $u->store_name,
                    'url' => $u->store_url,
                    'admin_status' => $u->admin_status,
                    'subscription_status' => $u->subscription_status,
                    'subscription_ends_at' => $u->subscription_ends_at,
                ] : null,
                'listings' => ['total' => (int) $u->listings_total, 'active' => (int) $u->listings_active],
                'bookings_received' => (int) $u->bookings_total,
                'last_booking_at' => $u->last_booking_at,
            ])->values(),
            'meta' => $this->meta($page) + [
                'without_store' => DB::table('users as u')->join('model_has_roles as mr', 'mr.model_id', '=', 'u.id')
                    ->join('roles', 'roles.id', '=', 'mr.role_id')->where('roles.name', 'seller')
                    ->whereNotExists(fn ($q) => $q->select(DB::raw(1))->from('onlinestores')->whereColumn('onlinestores.user_id', 'u.id'))
                    ->count(),
            ],
        ]);
    }

    public function customers(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate(['q' => 'nullable|string|max:100', 'page' => 'nullable|integer|min:1']);

        $bookings = DB::table('reservations')->groupBy('user_id')
            ->selectRaw('user_id, count(*) as bookings, max(created_at) as last_booking_at, sum(case when status = ? then total else 0 end) as spent', ['completed']);

        $page = DB::table('users as u')
            ->join('model_has_roles as mr', 'mr.model_id', '=', 'u.id')
            ->join('roles', 'roles.id', '=', 'mr.role_id')
            ->where('roles.name', 'customer')
            ->leftJoinSub($bookings, 'b', 'b.user_id', '=', 'u.id')
            ->when($f['q'] ?? null, function ($q, $v) {
                $like = '%' . $v . '%';
                $q->where(fn ($w) => $w->where('u.name', 'like', $like)->orWhere('u.email', 'like', $like)->orWhere('u.phone_number', 'like', $like));
            })
            ->orderByDesc('u.created_at')
            ->select('u.id', 'u.name', 'u.email', 'u.phone_number', 'u.nationality', 'u.created_at', 'u.email_verified_at', 'u.status', 'u.last_login_at',
                DB::raw('coalesce(b.bookings, 0) as bookings'), 'b.last_booking_at', DB::raw('coalesce(b.spent, 0) as spent'))
            ->paginate(self::PER_PAGE);

        return response()->json([
            'data' => collect($page->items())->map(fn ($u) => [
                'id' => (string) $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone_number,
                'nationality' => $u->nationality,
                'created_at' => $u->created_at,
                'email_verified' => (bool) $u->email_verified_at,
                // Account status (suspended / banned = blocked) and last sign-in
                'blocked' => in_array($u->status, \App\Models\User::BLOCKED_STATUSES, true),
                'status' => $u->status,
                'last_login_at' => $u->last_login_at,
                'bookings' => (int) $u->bookings,
                'last_booking_at' => $u->last_booking_at,
                'spent_completed' => (float) $u->spent,
            ])->values(),
            'meta' => $this->meta($page),
        ]);
    }

    public function reviews(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate([
            'status' => 'nullable|in:published,hidden,archived',
            'store' => 'nullable|integer',
            'page' => 'nullable|integer|min:1',
        ]);

        $page = DB::table('reviews as rv')
            ->leftJoin('listings as l', 'l.id', '=', 'rv.listing_id')
            ->leftJoin('users as u', 'u.id', '=', 'rv.user_id')
            ->leftJoin('onlinestores as s', 's.user_id', '=', 'rv.seller_id')
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('rv.status', $v))
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('s.id', $v))
            ->orderByDesc('rv.created_at')
            ->select('rv.id', 'rv.rating', 'rv.description', 'rv.status', 'rv.created_at', 'rv.reservation_id',
                'l.title as listing_title', 'u.name as author', 's.name as store_name')
            ->paginate(self::PER_PAGE);

        return response()->json([
            'data' => collect($page->items())->map(fn ($r) => [
                'id' => (string) $r->id,
                'rating' => (int) $r->rating,
                'text' => $r->description,
                'status' => $r->status,
                'created_at' => $r->created_at,
                'booking_id' => $r->reservation_id ? (string) $r->reservation_id : null,
                'listing' => $r->listing_title,
                'author' => $r->author,
                'store' => $r->store_name,
            ])->values(),
            'meta' => $this->meta($page) + ['stores' => $this->stores()],
        ]);
    }

    public function reviewStatus(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $data = $request->validate(['status' => 'required|in:published,hidden']);
        $before = DB::table('reviews')->where('id', $id)->first(['status', 'listing_id', 'onlinestore_id', 'user_id']);
        $updated = DB::table('reviews')->where('id', $id)->update(['status' => $data['status'], 'updated_at' => now()]);
        if (!$updated && !$before) {
            return response()->json(['message' => 'Review not found'], 404);
        }

        \App\Support\Activity::log('review.status_changed', [
            'subject_type' => 'review', 'subject_id' => (int) $id, 'target_user_id' => $before?->user_id,
            'store_id' => $before ? ($before->onlinestore_id ?: DB::table('listings')->where('id', $before->listing_id)->value('onlinestore_id')) : null,
            'details' => ['values' => ['status' => [$before?->status, $data['status']]], 'by' => 'rents.ma'],
        ]);

        return response()->json(['data' => ['type' => 'reviews', 'id' => (string) $id, 'attributes' => ['status' => $data['status']]]]);
    }

    // ---- Listings (moderation) ----------------------------------------------------------------

    /** GET admin/listings ?store=&category=&city=&status=&moderation=&q=&page= */
    public function listings(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate([
            'store' => 'nullable|integer',
            'category' => 'nullable|string|max:50',
            'city' => 'nullable|string|max:50',
            'status' => 'nullable|string|max:20',
            'moderation' => 'nullable|in:suspended,ok',
            'q' => 'nullable|string|max:100',
            'page' => 'nullable|integer|min:1',
        ]);

        $page = DB::table('listings as l')
            ->leftJoin('onlinestores as s', 's.id', '=', 'l.onlinestore_id')
            ->whereNull('l.deleted_at')
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('l.onlinestore_id', $v))
            ->when($f['category'] ?? null, fn ($q, $v) => $q->where('l.category', $v))
            ->when($f['city'] ?? null, fn ($q, $v) => $q->where('l.city', $v))
            ->when($f['status'] ?? null, fn ($q, $v) => $q->where('l.status', $v))
            ->when(($f['moderation'] ?? null) === 'suspended', fn ($q) => $q->where('l.admin_status', \App\Models\Listing::ADMIN_SUSPENDED))
            ->when(($f['moderation'] ?? null) === 'ok', fn ($q) => $q->where(fn ($w) => $w->whereNull('l.admin_status')->orWhere('l.admin_status', '!=', \App\Models\Listing::ADMIN_SUSPENDED)))
            ->when($f['q'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('l.title', 'like', "%{$v}%")->orWhere('l.url', 'like', "%{$v}%")))
            ->orderByDesc('l.created_at')
            ->orderByDesc('l.id')
            ->select('l.id', 'l.title', 'l.url', 'l.category', 'l.city', 'l.price', 'l.per', 'l.status', 'l.admin_status',
                'l.picture', 'l.created_at', 's.id as store_id', 's.name as store_name', 's.admin_status as store_admin_status')
            ->paginate(self::PER_PAGE);

        $ids = collect($page->items())->pluck('id');
        $bookings = DB::table('reservations')->whereIn('listing_id', $ids)->groupBy('listing_id')
            ->selectRaw('listing_id, count(*) as n')->pluck('n', 'listing_id');

        return response()->json([
            'data' => collect($page->items())->map(fn ($l) => [
                'id' => (string) $l->id,
                'title' => $l->title,
                'url' => $l->url,
                'category' => $l->category,
                'city' => $l->city,
                'price' => (float) $l->price,
                'per' => $l->per ?: 'day',
                'status' => $l->status,
                'suspended' => $l->admin_status === \App\Models\Listing::ADMIN_SUSPENDED,
                'picture' => $l->picture,
                'created_at' => $l->created_at,
                'bookings' => (int) ($bookings[$l->id] ?? 0),
                'store' => ['id' => $l->store_id ? (string) $l->store_id : null, 'name' => $l->store_name, 'approved' => $l->store_admin_status === Onlinestore::APPROVED],
            ])->values(),
            'meta' => $this->meta($page) + [
                'stores' => $this->stores(),
                'categories' => DB::table('listings')->whereNull('deleted_at')->distinct()->orderBy('category')->pluck('category')->filter()->values(),
                'cities' => DB::table('listings')->whereNull('deleted_at')->distinct()->orderBy('city')->pluck('city')->filter()->values(),
                'suspended_total' => DB::table('listings')->whereNull('deleted_at')->where('admin_status', \App\Models\Listing::ADMIN_SUSPENDED)->count(),
            ],
        ]);
    }

    /**
     * PATCH admin/listings/{id}/moderation {action: suspend|restore, reason}
     * Suspend: off rents.ma until restored (the company can't undo it); the company is emailed the
     * reason. Restore: back to normal (public again if the company has it active).
     */
    /**
     * GET admin/listings/{id}: one listing in full, for moderation, even when it is suspended,
     * paused or deleted (the public page no longer shows those). Photos, text, prices, contact,
     * questions and policies, its company and owner, bookings by status and its reviews.
     */
    public function listing(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $l = \App\Models\Listing::withoutGlobalScopes()->withTrashed()->findOrFail($id);
        $store = $l->onlinestore_id ? Onlinestore::withoutGlobalScopes()->find($l->onlinestore_id, ['id', 'name', 'url', 'admin_status']) : null;
        $owner = $l->user_id ? \App\Models\User::find($l->user_id, ['id', 'name', 'email', 'status']) : null;
        $photos = DB::table('listingsimgs')->where('listing_id', $l->id)->orderBy('id')->get(['id', 'picture', 'picturesmall', 'alttext'])
            ->map(fn ($p) => ['id' => (string) $p->id, 'picture' => $p->picture, 'small' => $p->picturesmall, 'alt' => $p->alttext])->values();
        $bookings = DB::table('reservations')->where('listing_id', $l->id)->groupBy('status')->selectRaw('status, count(*) n')->pluck('n', 'status');
        $reviews = DB::table('reviews')->where('listing_id', $l->id)->orderByDesc('created_at')->limit(20)
            ->get(['id', 'rating', 'description', 'status', 'name', 'created_at'])
            ->map(fn ($r) => ['id' => (string) $r->id, 'rating' => (int) $r->rating, 'text' => $r->description, 'status' => $r->status, 'author' => $r->name, 'created_at' => $r->created_at])->values();
        $qa = collect(['a', 'b', 'c'])->map(fn ($k) => ['q' => $l->{'question' . $k}, 'a' => $l->{'answer' . $k}])->filter(fn ($x) => $x['q'] || $x['a'])->values();
        $policies = collect(['a', 'b', 'c', 'd'])->map(fn ($k) => $l->{'policie' . $k})->filter()->values();

        return response()->json(['data' => [
            'id' => (string) $l->id,
            'title' => $l->title,
            'url' => $l->url,
            'category' => $l->category,
            'city' => $l->city,
            'address' => $l->address,
            'zip' => $l->zip,
            'description' => $l->description,
            'meta_description' => $l->meta_description,
            'price' => (float) $l->price,
            'per' => $l->per ?: 'day',
            'currency' => $l->currency ?: 'MAD',
            'adults_price' => $l->adults_price !== null ? (float) $l->adults_price : null,
            'children_price' => $l->children_price !== null ? (float) $l->children_price : null,
            'phone' => $l->phone,
            'available_from' => $l->startdate,
            'available_until' => $l->enddate,
            'status' => $l->status,
            'suspended' => $l->admin_status === \App\Models\Listing::ADMIN_SUSPENDED,
            'online' => !$l->trashed() && $l->isPubliclyVisible(),
            'deleted_at' => $l->deleted_at?->toIso8601String(),
            'created_at' => $l->created_at?->toIso8601String(),
            'updated_at' => $l->updated_at?->toIso8601String(),
            'picture' => $l->picture,
            'photos' => $photos,
            'questions' => $qa,
            'policies' => $policies,
            'store' => $store ? ['id' => (string) $store->id, 'name' => $store->name, 'url' => $store->url, 'approved' => $store->admin_status === Onlinestore::APPROVED] : null,
            'owner' => $owner ? ['id' => (string) $owner->id, 'name' => $owner->name, 'email' => $owner->email, 'blocked' => $owner->isBlocked()] : null,
            'bookings' => ['total' => (int) $bookings->sum(), 'by_status' => $bookings],
            'reviews' => $reviews,
        ]]);
    }

    public function moderateListing(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $data = $request->validate([
            'action' => 'required|in:suspend,restore',
            'reason' => 'required_if:action,suspend|nullable|string|min:5|max:1000',
        ]);
        $listing = \App\Models\Listing::withoutGlobalScopes()->with('user')->whereNull('deleted_at')->findOrFail($id);

        $suspend = $data['action'] === 'suspend';
        $listing->admin_status = $suspend ? \App\Models\Listing::ADMIN_SUSPENDED : 'approved';
        \App\Support\Activity::quietly(fn () => $listing->save());
        \App\Support\Activity::log($suspend ? 'listing.suspended_by_admin' : 'listing.restored_by_admin', [
            'subject_type' => 'listing', 'subject_id' => $listing->id, 'store_id' => $listing->onlinestore_id, 'target_user_id' => $listing->user_id,
            'details' => ['title' => $listing->title] + ($suspend ? ['reason' => trim($data['reason'])] : []),
        ]);

        $to = optional($listing->user)->email;
        if ($to) {
            try {
                \Illuminate\Support\Facades\Mail::to($to)->send(
                    new \App\Mail\ListingStatusMail($listing, $suspend ? 'rejected' : 'active', $suspend ? trim($data['reason']) : null)
                );
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning('Listing moderation mail failed', ['listing' => $listing->id, 'error' => $e->getMessage()]);
            }
        }

        return response()->json(['data' => ['type' => 'listings', 'id' => (string) $listing->id, 'attributes' => [
            'suspended' => $suspend,
            'status' => $listing->status,
        ]]]);
    }

    // ---- Subscription payments -------------------------------------------------------------

    /** GET admin/payments ?store=&page=  all subscription payments, with monthly totals */
    public function payments(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate(['store' => 'nullable|integer', 'page' => 'nullable|integer|min:1']);

        $base = fn () => DB::table('payments as p')->where('p.payable_type', Onlinestore::class)
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('p.onlinestore_id', $v));

        $page = $base()->leftJoin('onlinestores as s', 's.id', '=', 'p.onlinestore_id')
            ->orderByDesc('p.created_at')
            ->orderByDesc('p.id') // same second: newest recorded first
            ->select('p.id', 'p.created_at', 'p.amount', 'p.currency', 'p.payment_method', 'p.transaction_id', 'p.status', 's.id as store_id', 's.name as store_name')
            ->paginate(self::PER_PAGE);

        // Last 12 months, oldest first, months without payments included
        $since = now()->startOfMonth()->subMonths(11);
        $byMonth = $base()->where('p.status', 'succeeded')->where('p.created_at', '>=', $since)->get(['p.created_at', 'p.amount'])
            ->groupBy(fn ($p) => substr((string) $p->created_at, 0, 7))
            ->map(fn ($rows) => ['amount' => (float) $rows->sum('amount'), 'count' => $rows->count()]);
        $months = collect(range(0, 11))->map(function ($i) use ($since, $byMonth) {
            $key = $since->copy()->addMonths($i)->format('Y-m');
            return ['month' => $key, 'amount' => $byMonth[$key]['amount'] ?? 0.0, 'count' => $byMonth[$key]['count'] ?? 0];
        });

        return response()->json([
            'data' => collect($page->items())->map(fn ($p) => [
                'id' => (string) $p->id,
                'date' => $p->created_at,
                'amount' => (float) $p->amount,
                'currency' => $p->currency ?: 'MAD',
                'method' => $p->payment_method,
                'reference' => $p->transaction_id,
                'status' => $p->status,
                'store' => ['id' => $p->store_id ? (string) $p->store_id : null, 'name' => $p->store_name],
            ])->values(),
            'meta' => $this->meta($page) + [
                'stores' => $this->stores(),
                // money ("total" is already the number of payments, from the pagination)
                'total_amount' => (float) $base()->where('p.status', 'succeeded')->sum('p.amount'),
                'months' => $months->values(),
            ],
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Models\Onlinestore;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * GET /api/v2/admin/overview (super-admin only): the whole marketplace at a glance, for the admin
 * dashboard (admin.rents.ma). Companies by status, subscriptions ending soon, subscription income,
 * listings, bookings and customers, and one line per company. A fixed number of queries, whatever
 * the number of companies.
 */
class AdminOverviewController extends Controller
{
    public function show(Request $request)
    {
        $user = $request->user();
        if (!$user || !$user->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $now = now();
        $monthStart = $now->copy()->startOfMonth();
        $lastMonthStart = $monthStart->copy()->subMonth();
        $grace = Onlinestore::graceDays();

        $stores = Onlinestore::withoutGlobalScopes()->with('user:id,name,email,phone_number')->orderBy('name')->get();

        // Companies by approval status and, for approved paying ones, by subscription stage
        $byApproval = $stores->countBy('admin_status');
        $paying = $stores->filter(fn ($s) => $s->isApproved() && $s->subscription_status !== Onlinestore::FREE);
        $byStage = ['free_month' => 0, 'paid' => 0, 'payment_due' => 0, 'hidden' => 0];
        foreach ($paying as $s) {
            $stage = $s->subscriptionStage();
            if ($stage === 'hidden') $byStage['hidden']++;
            elseif ($stage === 'overdue') $byStage['payment_due']++;
            elseif ($s->subscription_status === 'trial') $byStage['free_month']++;
            else $byStage['paid']++;
        }

        // Ending within 7 days, or ended and in the grace days / hidden: who to contact
        $attention = $paying
            ->filter(fn ($s) => $s->subscription_ends_at && $s->subscription_ends_at->lte($now->copy()->addDays(7)))
            ->sortBy('subscription_ends_at')
            ->map(fn ($s) => [
                'id' => (string) $s->id,
                'name' => $s->name,
                'owner' => $s->user?->name,
                'email' => $s->email ?: $s->user?->email,
                'phone' => $s->phone ?: $s->user?->phone_number,
                'subscription_status' => $s->subscription_status,
                'stage' => $s->subscriptionStage(),
                'ends_at' => $s->subscription_ends_at?->toIso8601String(),
                'hidden_from' => $s->hiddenFrom()?->toIso8601String(),
            ])->values();

        // Subscription income
        $payments = fn ($from, $to = null) => DB::table('payments')->where('status', 'succeeded')
            ->where('payable_type', Onlinestore::class)
            ->where('created_at', '>=', $from)
            ->when($to, fn ($q) => $q->where('created_at', '<', $to));
        $income = [
            'this_month' => ['amount' => (float) $payments($monthStart)->sum('amount'), 'count' => $payments($monthStart)->count()],
            'last_month' => ['amount' => (float) $payments($lastMonthStart, $monthStart)->sum('amount'), 'count' => $payments($lastMonthStart, $monthStart)->count()],
            'total' => (float) DB::table('payments')->where('status', 'succeeded')->where('payable_type', Onlinestore::class)->sum('amount'),
        ];

        // Listings online (active, approved store, subscription live) and per store
        $liveStoreIds = Onlinestore::whereSubscriptionLive(
            DB::table('onlinestores')->select('onlinestores.id')->where('admin_status', Onlinestore::APPROVED)
        )->pluck('id');
        $listingsOnlineByStore = DB::table('listings')->whereNull('deleted_at')->whereIn('status', ['active', 'rented'])
            ->whereIn('onlinestore_id', $liveStoreIds)->groupBy('onlinestore_id')
            ->selectRaw('onlinestore_id, count(*) as n')->pluck('n', 'onlinestore_id');
        $listingsByStore = DB::table('listings')->whereNull('deleted_at')->groupBy('onlinestore_id')
            ->selectRaw('onlinestore_id, count(*) as n')->pluck('n', 'onlinestore_id');

        // Bookings
        $bookingsMonthByStore = DB::table('reservations')->where('created_at', '>=', $monthStart)
            ->groupBy('onlinestore_id')->selectRaw('onlinestore_id, count(*) as n')->pluck('n', 'onlinestore_id');
        $bookingsTotalByStore = DB::table('reservations')->groupBy('onlinestore_id')
            ->selectRaw('onlinestore_id, count(*) as n')->pluck('n', 'onlinestore_id');
        $bookingsByStatus = DB::table('reservations')->groupBy('status')->selectRaw('status, count(*) as n')->pluck('n', 'status');
        $lastPaymentByStore = DB::table('payments')->where('status', 'succeeded')->where('payable_type', Onlinestore::class)
            ->groupBy('onlinestore_id')->selectRaw('onlinestore_id, max(created_at) as at')->pluck('at', 'onlinestore_id');

        // Accounts
        $roleCount = fn ($role) => DB::table('model_has_roles')->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->where('roles.name', $role)->count();
        $customersNew = DB::table('model_has_roles')->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->join('users', 'users.id', '=', 'model_has_roles.model_id')
            ->where('roles.name', 'customer')->where('users.created_at', '>=', $monthStart)->count();

        // Last 12 months, month by month (oldest first): bookings made, their value (canceled ones
        // left out), new store applications, new customer accounts, subscription income.
        // One grouped query each, whatever the amount of data.
        $trendStart = $monthStart->copy()->subMonths(11);
        $ym = fn ($column) => "DATE_FORMAT($column, '%Y-%m')";
        $bookingsByMonth = DB::table('reservations')->where('created_at', '>=', $trendStart)
            ->groupByRaw($ym('created_at'))
            ->selectRaw($ym('created_at') . " as m, count(*) as n, sum(case when status <> 'canceled' then total else 0 end) as value")
            ->get()->keyBy('m');
        $companiesByMonth = DB::table('onlinestores')->where('created_at', '>=', $trendStart)
            ->groupByRaw($ym('created_at'))->selectRaw($ym('created_at') . ' as m, count(*) as n')->pluck('n', 'm');
        $customersByMonth = DB::table('model_has_roles')->join('roles', 'roles.id', '=', 'model_has_roles.role_id')
            ->join('users', 'users.id', '=', 'model_has_roles.model_id')
            ->where('roles.name', 'customer')->where('users.created_at', '>=', $trendStart)
            ->groupByRaw($ym('users.created_at'))->selectRaw($ym('users.created_at') . ' as m, count(*) as n')->pluck('n', 'm');
        $incomeByMonth = $payments($trendStart)->groupByRaw($ym('created_at'))
            ->selectRaw($ym('created_at') . ' as m, sum(amount) as amount')->pluck('amount', 'm');
        $trends = collect(range(0, 11))->map(function ($i) use ($trendStart, $bookingsByMonth, $companiesByMonth, $customersByMonth, $incomeByMonth) {
            $key = $trendStart->copy()->addMonths($i)->format('Y-m');
            return [
                'month' => $key,
                'bookings' => (int) ($bookingsByMonth[$key]->n ?? 0),
                'booking_value' => (float) ($bookingsByMonth[$key]->value ?? 0),
                'new_companies' => (int) ($companiesByMonth[$key] ?? 0),
                'new_customers' => (int) ($customersByMonth[$key] ?? 0),
                'income' => (float) ($incomeByMonth[$key] ?? 0),
            ];
        })->values();

        return response()->json(['data' => [
            'trends' => $trends,
            'companies' => [
                'total' => $stores->count(),
                'pending_review' => (int) ($byApproval[Onlinestore::PENDING] ?? 0),
                'approved' => (int) ($byApproval[Onlinestore::APPROVED] ?? 0),
                'rejected' => (int) ($byApproval[Onlinestore::REJECTED] ?? 0),
                'suspended' => (int) ($byApproval[Onlinestore::SUSPENDED] ?? 0),
                'free' => $stores->where('subscription_status', Onlinestore::FREE)->count(),
                'subscriptions' => $byStage,
            ],
            'attention' => $attention,
            'income' => $income,
            'listings' => [
                'online' => (int) $listingsOnlineByStore->sum(),
                'total' => (int) $listingsByStore->sum(),
            ],
            'bookings' => [
                'this_month' => (int) $bookingsMonthByStore->sum(),
                'total' => (int) $bookingsTotalByStore->sum(),
                'by_status' => $bookingsByStatus,
            ],
            'accounts' => [
                'sellers' => $roleCount('seller'),
                'customers' => $roleCount('customer'),
                'customers_new_this_month' => $customersNew,
            ],
            'stores' => $stores->map(fn ($s) => [
                'id' => (string) $s->id,
                'name' => $s->name,
                'url' => $s->url,
                'city' => $s->city,
                'admin_status' => $s->admin_status,
                'subscription_status' => $s->subscription_status,
                'stage' => $s->subscriptionStage(),
                'ends_at' => $s->subscription_status === Onlinestore::FREE ? null : $s->subscription_ends_at?->toIso8601String(),
                'listings_online' => (int) ($listingsOnlineByStore[$s->id] ?? 0),
                'listings_total' => (int) ($listingsByStore[$s->id] ?? 0),
                'bookings_this_month' => (int) ($bookingsMonthByStore[$s->id] ?? 0),
                'bookings_total' => (int) ($bookingsTotalByStore[$s->id] ?? 0),
                'last_payment_at' => isset($lastPaymentByStore[$s->id]) ? \Illuminate\Support\Carbon::parse($lastPaymentByStore[$s->id])->toIso8601String() : null,
            ])->values(),
            'generated_at' => $now->toIso8601String(),
            'grace_days' => $grace,
        ]]);
    }
}

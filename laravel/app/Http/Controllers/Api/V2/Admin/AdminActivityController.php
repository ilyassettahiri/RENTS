<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * GET admin/activity (super-admin only): the activity history of rents.ma, newest first, 50 a page.
 *   ?user=<id>    things this account did, or that concern it (its bookings, its suspension...)
 *   ?store=<id>   everything about one company
 *   ?type=listing|booking|store|review|payment|account|article|settings|verification|report|backup
 *   ?role=super-admin|seller|customer|system|guest   who did it
 *   ?type=listing&subject=<id>   one record (a listing's own history)
 *   ?from=&to=    dates (YYYY-MM-DD)
 */
class AdminActivityController extends Controller
{
    private const TYPES = ['listing', 'booking', 'store', 'review', 'payment', 'account', 'article', 'settings', 'verification', 'report', 'backup'];

    public function index(Request $request)
    {
        if (!$request->user()?->hasRole('super-admin')) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $f = $request->validate([
            'user' => 'nullable|integer',
            'store' => 'nullable|integer',
            'type' => 'nullable|in:' . implode(',', self::TYPES),
            'role' => 'nullable|in:super-admin,seller,customer,system,guest',
            'from' => 'nullable|date',
            'to' => 'nullable|date',
            'subject' => 'nullable|integer', // only with ?type=
            'page' => 'nullable|integer|min:1',
        ]);

        $page = DB::table('activity_log as a')
            ->leftJoin('users as u', 'u.id', '=', 'a.user_id')
            ->leftJoin('users as t', 't.id', '=', 'a.target_user_id')
            ->leftJoin('onlinestores as s', 's.id', '=', 'a.store_id')
            ->when($f['user'] ?? null, fn ($q, $v) => $q->where(fn ($w) => $w->where('a.user_id', $v)->orWhere('a.target_user_id', $v)))
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('a.store_id', $v))
            ->when($f['type'] ?? null, fn ($q, $v) => $q->where('a.action', 'like', $v . '.%'))
            ->when($f['role'] ?? null, fn ($q, $v) => $q->where('a.actor_role', $v))
            ->when(($f['subject'] ?? null) && ($f['type'] ?? null), fn ($q) => $q->where('a.subject_type', $f['type'])->where('a.subject_id', $f['subject']))
            ->when($f['from'] ?? null, fn ($q, $v) => $q->where('a.created_at', '>=', $v))
            ->when($f['to'] ?? null, fn ($q, $v) => $q->where('a.created_at', '<', \Illuminate\Support\Carbon::parse($v)->addDay()))
            ->orderByDesc('a.created_at')
            ->orderByDesc('a.id')
            ->select('a.*', 'u.name as actor_name', 'u.email as actor_email', 't.name as target_name', 's.name as store_name')
            ->paginate(50);

        return response()->json([
            'data' => collect($page->items())->map(fn ($a) => [
                'id' => (string) $a->id,
                'at' => \Illuminate\Support\Carbon::parse($a->created_at)->toIso8601String(),
                'action' => $a->action,
                'actor' => $a->user_id ? ['id' => (string) $a->user_id, 'name' => $a->actor_name, 'email' => $a->actor_email, 'role' => $a->actor_role] : ['id' => null, 'name' => null, 'role' => $a->actor_role ?: 'system'],
                'subject' => ['type' => $a->subject_type, 'id' => $a->subject_id ? (string) $a->subject_id : null],
                'store' => $a->store_id ? ['id' => (string) $a->store_id, 'name' => $a->store_name] : null,
                'target' => $a->target_user_id ? ['id' => (string) $a->target_user_id, 'name' => $a->target_name] : null,
                'details' => $a->details ? json_decode($a->details, true) : null,
                'ip' => $a->ip,
            ])->values(),
            'meta' => [
                'page' => $page->currentPage(), 'per_page' => $page->perPage(), 'total' => $page->total(), 'last_page' => $page->lastPage(),
                'types' => self::TYPES,
            ],
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\V2\Admin;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Support\Activity;
use Illuminate\Http\Request;

/**
 * Reports from travellers (admin dashboard > Reports, and the company page), super-admin only:
 *   GET   admin/reports?status=open|resolved|all&store=
 *   PATCH admin/reports/{id}  {status: open|resolved, admin_note?}
 */
class AdminReportController extends Controller
{
    private function denyUnlessSuperAdmin(Request $request)
    {
        $user = $request->user();
        return $user && $user->hasRole('super-admin') ? null : response()->json(['message' => 'Forbidden'], 403);
    }

    public static function present(Report $r): array
    {
        return [
            'id' => (string) $r->id,
            'reason' => $r->reason,
            'message' => $r->message,
            'name' => $r->name,
            'email' => $r->email,
            'has_account' => $r->reporter_id !== null,
            'reporter_id' => $r->reporter_id ? (string) $r->reporter_id : null,
            'source' => $r->source,
            'status' => $r->status,
            'admin_note' => $r->admin_note,
            'resolved_at' => $r->resolved_at?->toIso8601String(),
            'created_at' => $r->created_at?->toIso8601String(),
            'store' => $r->store ? ['id' => (string) $r->store->id, 'name' => $r->store->name, 'admin_status' => $r->store->admin_status] : null,
            'listing' => $r->listing ? ['id' => (string) $r->listing->id, 'title' => $r->listing->title] : null,
            'reservation_id' => $r->reservation_id ? (string) $r->reservation_id : null,
            // Other reports about the same company (repeat problems)
            'store_reports' => $r->onlinestore_id ? Report::where('onlinestore_id', $r->onlinestore_id)->count() : 0,
        ];
    }

    public function index(Request $request)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $f = $request->validate(['status' => 'nullable|in:open,resolved,all', 'store' => 'nullable|integer']);
        $status = $f['status'] ?? 'open';
        $rows = Report::query()
            ->with(['store' => fn ($q) => $q->withoutGlobalScopes(), 'listing' => fn ($q) => $q->withoutGlobalScopes()->withTrashed()])
            ->when($status !== 'all', fn ($q) => $q->where('status', $status))
            ->when($f['store'] ?? null, fn ($q, $v) => $q->where('onlinestore_id', $v))
            ->orderByDesc('created_at')->limit(200)->get();

        return response()->json([
            'data' => $rows->map(fn ($r) => self::present($r))->values(),
            'meta' => ['open' => Report::where('status', 'open')->count()],
        ]);
    }

    public function update(Request $request, $id)
    {
        if ($deny = $this->denyUnlessSuperAdmin($request)) {
            return $deny;
        }
        $report = Report::findOrFail($id);
        $data = $request->validate([
            'status' => 'required|in:open,resolved',
            'admin_note' => 'nullable|string|max:2000',
        ]);
        $resolved = $data['status'] === 'resolved';
        $report->forceFill([
            'status' => $data['status'],
            'admin_note' => array_key_exists('admin_note', $data) ? (trim(strip_tags((string) $data['admin_note'])) ?: null) : $report->admin_note,
            'resolved_by' => $resolved ? $request->user()->id : null,
            'resolved_at' => $resolved ? ($report->resolved_at ?? now()) : null,
        ])->save();

        Activity::log($resolved ? 'report.resolved' : 'report.reopened', [
            'subject_type' => 'report', 'subject_id' => $report->id, 'store_id' => $report->onlinestore_id,
        ]);

        return response()->json(['data' => self::present($report->fresh(['store' => fn ($q) => $q->withoutGlobalScopes(), 'listing' => fn ($q) => $q->withoutGlobalScopes()->withTrashed()]))]);
    }
}

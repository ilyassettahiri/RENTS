<?php

namespace App\Http\Controllers\Api\V2\Admin\ListingC;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;
use App\Models\Listing;

class DetailListingController extends Controller
{
    /**
     * Update the operational status of an isolated listing asset.
     */
    public function updateStatus(Request $request, $id)
    {
        $listing = Listing::where('user_id', Auth::id())->findOrFail($id);
        $status = $request->input('status');

        // Values of the listings.status column. Only 'active' and 'rented' are public
        // (Listing::PUBLIC_STATUSES); 'inactive' is the dashboard's "Pause". The old list had
        // 'completed' / 'cancelled' (not valid column values) and ignored 'draft' and 'inactive'.
        if (in_array($status, ['active', 'inactive', 'maintenance', 'draft', 'pending', 'rented', 'archived'], true)) {
            $listing->status = $status;
            $listing->save();
        }

        return response()->json([
            'data' => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'status' => $listing->status,
                ],
            ],
        ]);
    }

    /**
     * Display structural details for a single listing resource along with its reservation registry matrix.
     */
    public function showDetailListing(Request $request, $id)
    {
        // Enforce ownership visibility and eager-load the standardized plural relation
        $listing = Listing::where('user_id', Auth::id())
            ->with(['reservations' => function($query) {
                $query->orderBy('reservationstart', 'asc');
            }])
            ->findOrFail($id);

        return response()->json([
            'data' => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'id'         => $listing->id,
                    'title'      => $listing->title,
                    'price'      => (float)$listing->price,
                    'currency'   => $listing->currency ?? 'dh',
                    'status'     => $listing->status,
                    'category'   => $listing->category,
                    'picture'   => $listing->picture,
                    'url'        => $listing->url,
                    'created_at' => $listing->created_at ? $listing->created_at->toIso8601String() : null,

                    // Format structural reservations collection to directly feed the FullCalendar Engine
                    'reservations' => $listing->reservations->map(function ($reservation) {
                        return [
                            'id'     => $reservation->id,
                            'name'   => $reservation->name ?? 'Guest',
                            'phone'  => $reservation->phone ?? 'N/A',
                            'status' => $reservation->status ?? 'pending',
                            'start'  => $reservation->reservationstart ? Carbon::parse($reservation->reservationstart)->toIso8601String() : null,
                            'end'    => $reservation->reservationsend ? Carbon::parse($reservation->reservationsend)->toIso8601String() : null,
                        ];
                    }),
                ],
            ],
        ]);
    }

    /**
     * Process configuration revisions directly against unified master core structures.
     */
    public function updateDetailListing(Request $request, $id)
    {
        $listing = Listing::where('user_id', Auth::id())->findOrFail($id);
        $data = $request->input('data.attributes', []);

        // Safe operational fallbacks targeting unified schema attributes
        $listing->update([
            'title'    => $data['title'] ?? $listing->title,
            'price'    => $data['price'] ?? $listing->price,
            'status'   => $data['status'] ?? $listing->status,
            'category' => $data['category'] ?? $listing->category,
            'url'      => $data['url'] ?? $listing->url,
        ]);

        return response()->json([
            'data' => [
                'type' => 'listings',
                'id' => $listing->id,
                'attributes' => [
                    'id'       => $listing->id,
                    'title'    => $listing->title,
                    'price'    => (float)$listing->price,
                    'status'   => $listing->status,
                    'category' => $listing->category,
                    'url'      => $listing->url,
                ],
            ],
        ]);
    }
}

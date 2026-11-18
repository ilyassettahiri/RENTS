<?php

namespace App\Http\Controllers\Api\V2\Admin\CollectionC;

use App\Http\Controllers\Controller;
use App\Models\Collection;
use App\Models\Listing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * PUT seller-collections/{id}/listings  { listing_ids: [..] }
 * Sets which of the seller's listings belong to one of their collections (listings.collection_id).
 * Nothing in the dashboard could do this before: every collection stayed empty, and a discount
 * "for all listings in a collection" applied to nothing. Listings left out of the list leave the
 * collection; a listing belongs to one collection at a time (it moves if it was in another one).
 * Only the seller's own collection and listings are touched.
 */
class CollectionListingsController extends Controller
{
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $collection = Collection::where('seller_id', $user->id)->find($id);
        if (!$collection) {
            return response()->json(['message' => 'Collection not found in your account.'], 404);
        }

        $data = $request->validate([
            'listing_ids' => ['present', 'array', 'max:500'],
            'listing_ids.*' => ['integer'],
        ]);
        $ids = array_values(array_unique(array_map('intval', $data['listing_ids'])));

        DB::transaction(function () use ($user, $collection, $ids) {
            Listing::where('user_id', $user->id)
                ->where('collection_id', $collection->id)
                ->whereNotIn('id', $ids ?: [0])
                ->update(['collection_id' => null]);
            if ($ids) {
                Listing::where('user_id', $user->id)->whereIn('id', $ids)->update(['collection_id' => $collection->id]);
            }
        });

        $inCollection = Listing::where('user_id', $user->id)->where('collection_id', $collection->id)->pluck('id')->map(fn ($i) => (string) $i);

        return response()->json(['data' => ['collection_id' => (string) $collection->id, 'listing_ids' => $inCollection]]);
    }
}

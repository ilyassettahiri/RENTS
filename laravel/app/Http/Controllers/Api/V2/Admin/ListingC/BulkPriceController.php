<?php

namespace App\Http\Controllers\Api\V2\Admin\ListingC;

use App\Http\Controllers\Controller;
use App\Models\Listing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * POST seller-listings/prices: change the price of several of the seller's listings at once
 * (e.g. +20% for the high season, or the same price for all identical scooters).
 *
 *   ids:   listing ids (only the seller's own are changed; others are ignored)
 *   mode:  "set"     -> price = value
 *          "percent" -> price × (1 + value/100), rounded to a whole MAD; adult / child prices
 *                       (tours, activities) change by the same percentage
 *   value: the price (1 to 1,000,000) or the percentage (-90 to +500)
 *
 * Existing bookings keep the total they were made with.
 */
class BulkPriceController extends Controller
{
    public function update(Request $request)
    {
        $data = $request->validate([
            'ids' => ['required', 'array', 'min:1', 'max:500'],
            'ids.*' => ['integer'],
            'mode' => ['required', Rule::in(['set', 'percent'])],
            'value' => ['required', 'numeric'],
        ]);

        $value = (float) $data['value'];
        if ($data['mode'] === 'set' && ($value < 1 || $value > 1000000)) {
            return response()->json(['message' => 'Enter a price between 1 and 1,000,000 MAD.', 'errors' => ['value' => ['Enter a price between 1 and 1,000,000 MAD.']]], 422);
        }
        if ($data['mode'] === 'percent' && ($value < -90 || $value > 500 || $value == 0)) {
            return response()->json(['message' => 'Enter a percentage between -90 and +500.', 'errors' => ['value' => ['Enter a percentage between -90 and +500.']]], 422);
        }

        $listings = Listing::where('user_id', $request->user()->id)
            ->whereIn('id', array_unique($data['ids']))
            ->get(['id', 'title', 'price', 'weekly_price', 'monthly_price', 'adults_price', 'children_price']);

        $scale = fn ($p) => $p === null || $p === '' ? $p : max(1, round((float) $p * (1 + $value / 100)));

        $changed = [];
        DB::transaction(function () use ($listings, $data, $value, $scale, &$changed) {
            foreach ($listings as $l) {
                $old = (float) $l->price;
                $l->price = $data['mode'] === 'set' ? round($value, 2) : $scale($l->price);
                if ($data['mode'] === 'percent') {
                    $l->adults_price = $scale($l->adults_price);
                    $l->children_price = $scale($l->children_price);
                    // weekly / monthly prices follow the same % change
                    $l->weekly_price = $scale($l->weekly_price);
                    $l->monthly_price = $scale($l->monthly_price);
                } else {
                    // A new normal price: weekly / monthly prices above it no longer make sense
                    foreach (['weekly_price', 'monthly_price'] as $col) {
                        if ($l->{$col} !== null && (float) $l->{$col} > (float) $l->price) {
                            $l->{$col} = null;
                        }
                    }
                }
                $l->save();
                $changed[] = ['id' => (string) $l->id, 'title' => $l->title, 'old' => $old, 'new' => (float) $l->price];
            }
        });

        return response()->json([
            'data' => $changed,
            'meta' => ['changed' => count($changed), 'ignored' => count(array_unique($data['ids'])) - count($changed)],
        ]);
    }
}

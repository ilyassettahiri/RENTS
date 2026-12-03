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
 *          "long_stay" -> weekly / monthly prices (per day, from 7 / 30 days) set as a discount on
 *                       each listing's normal price: weekly_discount / monthly_discount, 1 to 90 (%);
 *                       0 removes that price, left out = unchanged. Only listings priced per day or
 *                       night have them; the others are skipped (meta.skipped).
 *   value: the price (1 to 1,000,000) or the percentage (-90 to +500); not used by long_stay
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
            'mode' => ['required', Rule::in(['set', 'percent', 'long_stay'])],
            'value' => ['required_unless:mode,long_stay', 'numeric'],
            'weekly_discount' => ['nullable', 'numeric', 'min:0', 'max:90'],
            'monthly_discount' => ['nullable', 'numeric', 'min:0', 'max:90'],
        ]);

        if ($data['mode'] === 'long_stay') {
            return $this->longStay($request, $data);
        }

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

    /**
     * Weekly / monthly prices from a discount on the normal price (e.g. -15% from 7 days, -30%
     * from 30 days), rounded to a whole MAD. A monthly price above the weekly one is lowered to it.
     */
    private function longStay(Request $request, array $data)
    {
        $weekly = $data['weekly_discount'] ?? null;
        $monthly = $data['monthly_discount'] ?? null;
        if ($weekly === null && $monthly === null) {
            $msg = 'Enter a weekly or a monthly discount.';

            return response()->json(['message' => $msg, 'errors' => ['weekly_discount' => [$msg]]], 422);
        }

        $listings = Listing::where('user_id', $request->user()->id)
            ->whereIn('id', array_unique($data['ids']))
            ->get(['id', 'title', 'price', 'per', 'weekly_price', 'monthly_price']);

        // null = unchanged, 0 = removed, else the price after the discount
        $rate = function (float $price, $discount, $current) {
            if ($discount === null) {
                return $current;
            }
            if ((float) $discount == 0.0) {
                return null;
            }

            return max(1, round($price * (1 - (float) $discount / 100)));
        };

        $changed = [];
        $skipped = 0;
        DB::transaction(function () use ($listings, $weekly, $monthly, $rate, &$changed, &$skipped) {
            foreach ($listings as $l) {
                $price = (float) $l->price;
                if (!$l->supportsLongStayPrices() || $price <= 0) {
                    $skipped++;
                    continue;
                }
                $l->weekly_price = $rate($price, $weekly, $l->weekly_price);
                $l->monthly_price = $rate($price, $monthly, $l->monthly_price);
                if ($l->weekly_price !== null && $l->monthly_price !== null && (float) $l->monthly_price > (float) $l->weekly_price) {
                    $l->monthly_price = $l->weekly_price;
                }
                $l->save();
                $changed[] = [
                    'id' => (string) $l->id, 'title' => $l->title, 'price' => $price,
                    'weekly_price' => $l->weekly_price === null ? null : (float) $l->weekly_price,
                    'monthly_price' => $l->monthly_price === null ? null : (float) $l->monthly_price,
                ];
            }
        });

        return response()->json([
            'data' => $changed,
            'meta' => [
                'changed' => count($changed),
                'skipped' => $skipped,
                'ignored' => count(array_unique($data['ids'])) - count($changed) - $skipped,
            ],
        ]);
    }
}

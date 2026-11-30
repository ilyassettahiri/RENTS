<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * How many travellers saved a listing or a company, for ranking (home page "Most saved by
 * travellers", home grid, stores directory). Only travellers with a verified email count: never a
 * company account (sellers, rents.ma team) and never the company's own account, so a company can't
 * push itself up with its own or made-up accounts. One save per traveller (unique index).
 */
class Popularity
{
    /** listing_id, saves */
    public static function listingSaves()
    {
        return self::counted(DB::table('favorites as f'), 'f.listing_id');
    }

    /** Travellers who saved one listing (listing page: "Saved by N travellers"). */
    public static function savesFor($listingId): int
    {
        // first() keeps the count column (value('saves') replaced the select and lost it)
        return (int) (self::listingSaves()->where('f.listing_id', $listingId)->first()?->saves ?? 0);
    }

    /** onlinestore_id, saves */
    public static function storeSaves()
    {
        return self::counted(DB::table('favoritestores as f'), 'f.onlinestore_id');
    }

    private static function counted($query, string $column)
    {
        return $query
            ->join('users as u', 'u.id', '=', 'f.user_id')
            ->whereNotNull('u.email_verified_at')
            ->where(fn ($q) => $q->whereNull('f.seller_id')->orWhereColumn('f.user_id', '!=', 'f.seller_id'))
            ->whereNotExists(function ($q) {
                $q->select(DB::raw(1))->from('model_has_roles as mr')->join('roles as r', 'r.id', '=', 'mr.role_id')
                    ->whereColumn('mr.model_id', 'f.user_id')->where('mr.model_type', User::class)
                    ->whereIn('r.name', ['seller', 'super-admin']);
            })
            ->groupBy($column)
            ->selectRaw($column . ' as id, count(*) as saves');
    }
}

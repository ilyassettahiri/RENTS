<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Review;
use App\Models\Favorite;
use App\Models\Listingsimg;
use App\Models\Reservation;


class Listing extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];



    public function listable()
    {
        return $this->morphTo();
    }


    public function listingsimg(): HasMany {


        return $this->hasMany(Listingsimg::class);
    }

    public function review(): HasMany {


        return $this->hasMany(Review::class);
    }



    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function reservation(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'listing_id');
    }

    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }


    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function seller()
    {
        return $this->belongsTo(User::class, 'user_id');
    }



    public function discounts()
    {
        return $this->belongsToMany(Discount::class, 'discount_listing');
    }


}

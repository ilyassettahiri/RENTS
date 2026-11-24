<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use App\Enums\Status;


class Reservation extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];



    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function listing(): belongsTo {

        // withTrashed: a past booking keeps showing its listing after the listing is deleted.
        // and ignores the public-page filters: a booking keeps showing its listing even when the
        // listing is paused or its store is suspended (thank-you page, emails).
        return $this->belongsTo(Listing::class)->withTrashed()
            ->withoutGlobalScope(\App\Http\Middleware\HidePausedListings::SCOPE)
            ->withoutGlobalScope(\App\Http\Middleware\HidePausedListings::STORE_SCOPE);

    }


    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
        // If your seller ID column in reservations table is named user_id,
        // change 'seller_id' above to 'user_id'
    }


    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }


    public function onlinestore(): belongsTo {

        return $this->belongsTo(Onlinestore::class);

    }


    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

// The rental shop / agency owner that receives the booking funds
    public function vendor()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    // The localized CRM customer record for that specific shop
    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id')->withTrashed();
    }


// Bien et Sport







}

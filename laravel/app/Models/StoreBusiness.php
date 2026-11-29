<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Legal identity of a store's company (see App\Support\StoreVerification). */
class StoreBusiness extends Model
{
    protected $table = 'store_business';

    protected $guarded = ['id'];

    protected $casts = ['submitted_at' => 'datetime', 'verified_at' => 'datetime'];
}

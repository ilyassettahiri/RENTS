<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A company document uploaded for verification (private file; see App\Support\StoreVerification). */
class StoreDocument extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['reviewed_at' => 'datetime'];

    public function store()
    {
        return $this->belongsTo(Onlinestore::class, 'onlinestore_id');
    }
}

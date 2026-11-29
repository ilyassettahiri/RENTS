<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A subscription payment declared by a company, waiting for rents.ma to confirm it. */
class PaymentReceipt extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['reviewed_at' => 'datetime', 'paid_on' => 'date', 'amount' => 'decimal:2'];

    public function store()
    {
        return $this->belongsTo(Onlinestore::class, 'onlinestore_id');
    }
}

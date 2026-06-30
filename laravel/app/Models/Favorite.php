<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


class Favorite extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];



    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }





   // ✅ Centralized Listing Link
    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }





}

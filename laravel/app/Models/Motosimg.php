<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Motosimg extends Model
{



   protected $guarded = ['id', 'created_at', 'updated_at'];

    public function motosimg(): BelongsTo {

        return $this->belongsTo(Motosimg::class);

    }


}

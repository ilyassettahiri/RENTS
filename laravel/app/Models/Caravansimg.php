<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Caravansimg extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];

    public function caravansimg(): BelongsTo {

        return $this->belongsTo(Caravansimg::class);

    }


}

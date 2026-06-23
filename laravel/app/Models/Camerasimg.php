<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Camerasimg extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];

    public function camerasimg(): BelongsTo {

        return $this->belongsTo(Camerasimg::class);

    }


}

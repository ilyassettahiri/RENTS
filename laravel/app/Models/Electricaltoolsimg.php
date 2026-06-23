<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Electricaltoolsimg extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];

    public function electricaltoolsimg(): BelongsTo {

        return $this->belongsTo(Electricaltoolsimg::class);

    }


}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Landingpageimg extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];

    public function landingpageimg(): BelongsTo {

        return $this->belongsTo(Landingpageimg::class);

    }


}

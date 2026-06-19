<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


class Toursimg extends Model
{

    protected $fillable = ['tour_id','picture', 'alttext','picturesmall','picturesxlarge'];

    public function toursimg(): BelongsTo {

        return $this->belongsTo(Toursimg::class);

    }
}

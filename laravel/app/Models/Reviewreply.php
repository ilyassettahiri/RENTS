<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Enums\Status;

class Reviewreply extends Model
{



       protected $guarded = ['id', 'created_at', 'updated_at'];



    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }



    public function review(): belongsTo {

        return $this->belongsTo(Review::class);

    }



}

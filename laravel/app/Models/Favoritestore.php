<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;



class Favoritestore extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];


    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }







       public function onlinestore(): BelongsTo {
            return $this->belongsTo(Onlinestore::class, 'onlinestore_id');
        }


}

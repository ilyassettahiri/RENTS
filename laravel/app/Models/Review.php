<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Models\Reviewreply;

use App\Enums\Status;


class Review extends Model
{


       protected $guarded = ['id', 'created_at', 'updated_at'];



        protected $casts = [
            'like' => 'integer',
        ];






    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function onlinestore(): belongsTo {

        return $this->belongsTo(Onlinestore::class);

    }



    public function reviewreply()
    {
        return $this->hasMany(Reviewreply::class);
    }




   // ✅ Centralized Listing Link
    public function listing(): BelongsTo
    {
        // withTrashed: a review keeps showing its listing after the listing is deleted.
        return $this->belongsTo(Listing::class)->withTrashed();
    }

    public function reservation(): BelongsTo {
        return $this->belongsTo(Reservation::class);
    }


    public function likedUsers()
    {
        return $this->belongsToMany(User::class, 'review_likes')->withTimestamps();
    }

}

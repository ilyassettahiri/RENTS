<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Review;
use App\Models\Favorite;
use App\Models\Transportationsimg;
use App\Models\Reservation;


class Transportation extends Model
{


    protected $fillable = ['collection_id','discount_id','per','onlinestore_id','address','city','zip','country','phone','startdate','enddate','title','description','price','url','user_id','picture','brand_name'];




    public function listing()
    {
        // Remove the database-style method from the relation definition
        return $this->morphOne(Listing::class, 'listable');
    }

    /**
     * Automatically boot cleanup events
     */
    protected static function booted()
    {
        static::deleting(function ($model) {
            // This ensures when the Car/Surf dies, Eloquent deletes the attached Listing row
            if ($model->listing) {
                $model->listing->delete();
            }
        });
    }

    public function servicesimg(): HasMany {


        return $this->hasMany(Transportationsimg::class);
    }




    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }



    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }

    public function reservation(): HasMany {


        return $this->hasMany(Reservation::class);
    }


    public function review(): HasMany {


        return $this->hasMany(Review::class);
    }
}

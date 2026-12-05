<?php

namespace App\Models;


use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Review;
use App\Models\Favorite;

use App\Models\Reservation;


class Tour extends Model
{

   protected $guarded = ['id', 'created_at', 'updated_at'];

    /** Day descriptions (answerdetaila, b...) from the portal's text editor, shown as HTML on rents.ma: cleaned when saved */
    public function setAttribute($key, $value)
    {
        if (is_string($key) && preg_match('/^answerdetail[a-z]$/', $key)) {
            $value = \App\Support\ArticleHtml::cleanSeller($value);
        }
        return parent::setAttribute($key, $value);
    }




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

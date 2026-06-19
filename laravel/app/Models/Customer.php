<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


/**
 * @property int                                                         $id
 * @property string                                                      $name
 * @property string|null                                                 $description
 *
 * @property \Illuminate\Database\Eloquent\Collection|\App\Models\Item[] $items
 */
class Customer extends Model
{
    protected $fillable = ['name','email' ,'address','city','zip','country','phone','status','user_id','category','listings_thumb','listings_title','listings_price','url',

    'listing_id' ,'surf_id','camera_id','tour_id','excursion_id', 'apartment_id','riad_id','villa_id','activity_id','electricaltool_id','mechanicaltool_id','service_id',

    'boat_id','caravan_id','car_id','moto_id','scooter_id','taxiaeroport_id','transportation_id','velo_id',

    ];


    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }



    public function scopeName(Builder $query, string $value): Builder
    {
        return $query->where('customers.name', 'LIKE', "%{$value}%", 'or');
    }

    public function scopeDescription(Builder $query, string $value): Builder
    {
        return $query->where('customers.description', 'LIKE', "%{$value}%", 'or');
    }













    public function surf(){


        return $this->belongsTo(Surf::class);
    }








    public function camera(){


        return $this->belongsTo(Camera::class);
    }



















    // Immobilier


    public function apartment(){


        return $this->belongsTo(Apartment::class);
    }






    public function riad(){


        return $this->belongsTo(Riad::class);
    }




    public function villa(){


        return $this->belongsTo(Villa::class);
    }






    // Loisirs


    public function activitie(){


        return $this->belongsTo(Activity::class);
    }









    // Materiels


    public function electricaltool(){


        return $this->belongsTo(Electricaltool::class);
    }





    public function mechanicaltool(){


        return $this->belongsTo(Mechanicaltool::class);
    }









    // Services

    public function service(){


        return $this->belongsTo(Service::class);
    }


    // Vehicules


    public function boat(){


        return $this->belongsTo(Boat::class);
    }




    public function caravan(){


        return $this->belongsTo(Caravan::class);
    }


    public function car(){


        return $this->belongsTo(Car::class);
    }




    public function moto(){


        return $this->belongsTo(Moto::class);
    }


    public function scooter(){


        return $this->belongsTo(Scooter::class);
    }


    public function taxiaeroport(){


        return $this->belongsTo(Taxiaeroport::class);
    }


    public function transportation(){


        return $this->belongsTo(Transportation::class);
    }


    public function velo(){


        return $this->belongsTo(Velo::class);
    }


    /**
     * @return bool|null
     * @throws \Exception
     */

}

<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Enums\Status;


class Reservation extends Model
{


    protected $fillable = ['collection_id','discount_id','name','email','address','city','zip','country','phone','reservationstart' ,'reservationsend' ,'status','user_id','onlinestore_id','checkout_id','category','listings_thumb','listings_title','listings_price','url',

    'listing_id','surf_id','camera_id','tour_id','excursion_id',

    'apartment_id','riad_id','villa_id',

    'activity_id',

    'electricaltool_id','mechanicaltool_id',

    'service_id',

    'boat_id','caravan_id','car_id','moto_id','scooter_id','taxiaeroport_id','transportation_id','velo_id',

];



    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function listing(): belongsTo {

        return $this->belongsTo(Listing::class);

    }


    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }


    public function onlinestore(): belongsTo {

        return $this->belongsTo(Onlinestore::class);

    }









// Bien et Sport






    public function surf(): belongsTo {


        return $this->belongsTo(Surf::class);
    }







    public function camera(): belongsTo {


        return $this->belongsTo(Camera::class);
    }













    // Immobilier


    public function apartment(): belongsTo {


        return $this->belongsTo(Apartment::class);
    }





    public function riad(): belongsTo {


        return $this->belongsTo(Riad::class);
    }




    public function villa(): belongsTo {


        return $this->belongsTo(Villa::class);
    }






    // Loisirs


    public function activitie(): belongsTo {


        return $this->belongsTo(Activity::class);
    }








    // Materiels


    public function electricaltool(): belongsTo {


        return $this->belongsTo(Electricaltool::class);
    }





    public function mechanicaltool(): belongsTo {


        return $this->belongsTo(Mechanicaltool::class);
    }








    // Services

    public function service(): belongsTo {


        return $this->belongsTo(Service::class);
    }


    // Vehicules


    public function boat(): belongsTo {


        return $this->belongsTo(Boat::class);
    }




    public function caravan(): belongsTo {


        return $this->belongsTo(Caravan::class);
    }


    public function car(): belongsTo {


        return $this->belongsTo(Car::class);
    }





    public function moto(): belongsTo {


        return $this->belongsTo(Moto::class);
    }


    public function scooter(): belongsTo {


        return $this->belongsTo(Scooter::class);
    }


    public function taxiaeroport(): belongsTo {


        return $this->belongsTo(Taxiaeroport::class);
    }


    public function transportation(): belongsTo {


        return $this->belongsTo(Transportation::class);
    }


    public function velo(): belongsTo {


        return $this->belongsTo(Velo::class);
    }


}

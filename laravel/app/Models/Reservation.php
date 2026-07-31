<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use App\Enums\Status;


class Reservation extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];



    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function listing(): belongsTo {

        return $this->belongsTo(Listing::class);

    }


    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function seller()
    {
        return $this->belongsTo(User::class, 'seller_id');
        // If your seller ID column in reservations table is named user_id,
        // change 'seller_id' above to 'user_id'
    }


    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }


    public function onlinestore(): belongsTo {

        return $this->belongsTo(Onlinestore::class);

    }


    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

// The rental shop / agency owner that receives the booking funds
    public function vendor()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    // The localized CRM customer record for that specific shop
    public function customer()
    {
        return $this->belongsTo(Customer::class, 'customer_id');
    }


// Bien et Sport
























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

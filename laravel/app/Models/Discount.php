<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;


class Discount extends Model
{



    protected $fillable = [
        'code',
        'discountvalue',
        'applies_to',
        'requirements',
        'purchaseamount',
        'user_id',
    ];







    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }










    public function listing(): HasMany {


        return $this->hasMany(Listing::class);
    }

    public function favorite(): HasMany {


        return $this->hasMany(Favorite::class);
    }



    public function reservation(): HasMany {


        return $this->hasMany(Reservation::class);
    }



    public function customer(): HasMany {


        return $this->hasMany(Customer::class);
    }


    public function review(): HasMany {


        return $this->hasMany(Review::class);
    }

    public function collection(): HasMany {


        return $this->hasMany(Collection::class);
    }


    public function discount(): HasMany {


        return $this->hasMany(Discount::class);
    }




     // Bien et Sport




















    public function surfs(): HasMany {


        return $this->hasMany(Surf::class);
    }







    // Electronique



    public function cameras(): HasMany {


        return $this->hasMany(Camera::class);
    }





















    // Evenement

















    // Habillement








    // Immobilier


    public function apartments(): HasMany {


        return $this->hasMany(Apartment::class);
    }









    public function riads(): HasMany {


        return $this->hasMany(Riad::class);
    }




    public function villas(): HasMany {


        return $this->hasMany(Villa::class);
    }






    // Loisirs


    public function activities(): HasMany {


        return $this->hasMany(Activity::class);
    }











    // Maison et Jardin









    // Materiels


    public function electricaltools(): HasMany {


        return $this->hasMany(Electricaltool::class);
    }





    public function mechanicaltools(): HasMany {


        return $this->hasMany(Mechanicaltool::class);
    }













    // Services

    public function services(): HasMany {


        return $this->hasMany(Service::class);
    }


    // Vehicules


    public function boats(): HasMany {


        return $this->hasMany(Boat::class);
    }




    public function caravans(): HasMany {


        return $this->hasMany(Caravan::class);
    }


    public function cars(): HasMany {


        return $this->hasMany(Car::class);
    }





    public function motos(): HasMany {


        return $this->hasMany(Moto::class);
    }


    public function scooters(): HasMany {


        return $this->hasMany(Scooter::class);
    }


    public function taxiaeroports(): HasMany {


        return $this->hasMany(Taxiaeroport::class);
    }


    public function transportations(): HasMany {


        return $this->hasMany(Transportation::class);
    }


    public function velos(): HasMany {


        return $this->hasMany(Velo::class);
    }








    public function scopeCode(Builder $query, string $value): Builder
    {
        return $query->where('discounts.code', 'LIKE', "%{$value}%", 'or');
    }

    public function scopeDiscountvalue(Builder $query, string $value): Builder
    {
        return $query->where('discounts.discountvalue', 'LIKE', "%{$value}%", 'or');
    }



}

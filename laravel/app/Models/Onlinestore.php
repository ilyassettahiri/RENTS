<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Listing;
use App\Models\Favorite;

use App\Models\Reservation;
use App\Models\Customer;
use App\Models\Review;
use App\Models\Collection;
use App\Models\Discount;










use App\Models\Surf  ;









use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;



use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;
















use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;




class Onlinestore extends Model
{
    /**
     * Approval (admin_status): a new company's store starts "pending_review"; its listings stay off
     * rents.ma until a super-admin approves it (HidePausedListings::STORE_SCOPE).
     */
    public const APPROVED = 'approved';
    public const PENDING = 'pending_review';
    public const REJECTED = 'rejected';
    public const SUSPENDED = 'suspended';

    /** Free month given at approval (subscription_status "trial"). */
    public const TRIAL_DAYS = 30;

    protected $casts = [
        'approved_at' => 'datetime',
        'subscription_ends_at' => 'datetime',
        'is_verified' => 'boolean',
    ];

    public function isApproved(): bool
    {
        return $this->admin_status === self::APPROVED;
    }



   protected $guarded = ['id', 'created_at', 'updated_at'];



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


    // Public reviews only: the seller can hide or archive a review from the dashboard, and those
    // must not show on rents.ma or count in the rating. The seller's own review pages query the
    // Review model directly, so they still see every review.
    public function review(): HasMany {
        return $this->hasMany(Review::class)->where('status', 'published');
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









}

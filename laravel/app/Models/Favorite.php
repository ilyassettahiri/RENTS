<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


class Favorite extends Model
{



    protected $fillable = [ 'seller_id','user_id','title','status','listing_old','city','picture','price','category','url',

    'surf_id','camera_id','tour_id','excursion_id', 'apartment_id','riad_id','villa_id','activity_id','electricaltool_id','mechanicaltool_id',

    'service_id','boat_id','caravan_id','car_id','moto_id','scooter_id','taxiaeroport_id','transportation_id','velo_id',


];


    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }















        public function surfs(): BelongsTo {


            return $this->belongsTo(Surfs::class);
        }
















        // Immobilier


        public function apartments(): BelongsTo {


            return $this->belongsTo(Apartments::class);
        }





        public function riads(): BelongsTo {


            return $this->belongsTo(Riads::class);
        }



        public function villas(): BelongsTo {


            return $this->belongsTo(Villas::class);
        }






        // Loisirs


        public function activities(): BelongsTo {


            return $this->belongsTo(Activities::class);
        }










        // Materiels


        public function electricaltools(): BelongsTo {


            return $this->belongsTo(Electricaltools::class);
        }





        public function mechanicaltools(): BelongsTo {


            return $this->belongsTo(Mechanicaltools::class);
        }










        // Services

        public function services(): BelongsTo {


            return $this->belongsTo(Services::class);
        }


        // Vehicules


        public function boats(): BelongsTo {


            return $this->belongsTo(Boats::class);
        }




        public function caravans(): BelongsTo {


            return $this->belongsTo(Caravans::class);
        }


        public function cars(): BelongsTo {


            return $this->belongsTo(Cars::class);
        }





        public function motos(): BelongsTo {


            return $this->belongsTo(Motos::class);
        }


        public function scooters(): BelongsTo {


            return $this->belongsTo(Scooters::class);
        }


        public function taxiaeroports(): BelongsTo {


            return $this->belongsTo(Taxiaeroports::class);
        }


        public function transportations(): BelongsTo {


            return $this->belongsTo(Transportations::class);
        }


        public function velos(): BelongsTo {


            return $this->belongsTo(Velos::class);
        }



}

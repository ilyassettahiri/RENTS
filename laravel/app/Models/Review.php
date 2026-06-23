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






    public function surfs(): belongsTo {


        return $this->belongsTo(Surfs::class);
    }



















    // Immobilier


    public function apartments(): belongsTo {


        return $this->belongsTo(Apartments::class);
    }






    public function riads(): belongsTo {


        return $this->belongsTo(Riads::class);
    }




    public function villas(): belongsTo {


        return $this->belongsTo(Villas::class);
    }






    // Loisirs


    public function activities(): belongsTo {


        return $this->belongsTo(Activities::class);
    }










    // Materiels


    public function electricaltools(): belongsTo {


        return $this->belongsTo(Electricaltools::class);
    }





    public function mechanicaltools(): belongsTo {


        return $this->belongsTo(Mechanicaltools::class);
    }







    // Services

    public function services(): belongsTo {


        return $this->belongsTo(Services::class);
    }


    // Vehicules


    public function boats(): belongsTo {


        return $this->belongsTo(Boats::class);
    }


    public function camions(): belongsTo {


        return $this->belongsTo(Camions::class);
    }

    public function caravans(): belongsTo {


        return $this->belongsTo(Caravans::class);
    }


    public function cars(): belongsTo {


        return $this->belongsTo(Cars::class);
    }




    public function motos(): belongsTo {


        return $this->belongsTo(Motos::class);
    }


    public function scooters(): belongsTo {


        return $this->belongsTo(Scooters::class);
    }


    public function taxiaeroports(): belongsTo {


        return $this->belongsTo(Taxiaeroports::class);
    }


    public function transportations(): belongsTo {


        return $this->belongsTo(Transportations::class);
    }


    public function velos(): belongsTo {


        return $this->belongsTo(Velos::class);
    }





}

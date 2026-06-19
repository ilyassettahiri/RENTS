<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
use App\Notifications\Auth\ResetPasswordNotification;
use Laravel\Passport\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Models\Reviewreply;



use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;

use App\Models\Onlinestore;
use App\Models\Listing;
use App\Models\Favorite;
use App\Models\Favoritestore;


use App\Models\Reservation;
use App\Models\Customer;
use App\Models\Review;
use App\Models\Collection;
use App\Models\Discount;










use App\Models\Surf  ;







use App\Models\Camera  ;

use App\Models\Tour  ;

use App\Models\Excursion  ;























use App\Models\Apartment  ;


use App\Models\Maison  ;
use App\Models\Riad  ;

use App\Models\Villa  ;


use App\Models\Activity  ;








use App\Models\Electricaltool  ;

use App\Models\Mechanicaltool  ;





use App\Models\Service  ;



use App\Models\Boat  ;

use App\Models\Caravan  ;
use App\Models\Car  ;

use App\Models\Moto  ;
use App\Models\Scooter  ;
use App\Models\Taxiaeroport  ;
use App\Models\Transportation  ;
use App\Models\Velo  ;






class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens, HasRoles, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'profile_image',
        'phone_number',
        'address','city','zip','country', 'first_name', 'last_name',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
    ];



    public function conversations()
    {

        return $this->hasMany(Conversation::class,'sender_id')->orWhere('receiver_id',$this->id)->whereNotDeleted();
    }



    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }


    public function Reviewreply(): HasMany
    {
        return $this->hasMany(Reviewreply::class);
    }



    public function onlinestore(): HasMany {


        return $this->hasMany(Onlinestore::class);
    }


    public function listing(): HasMany {


        return $this->hasMany(Listing::class);
    }

    public function favorite(): HasMany {


        return $this->hasMany(Favorite::class);
    }

    public function favoritestore(): HasMany {


        return $this->hasMany(Favoritestore::class);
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








    public function surfs(): HasMany {


        return $this->hasMany(Surfs::class);
    }








    public function cameras(): HasMany {


        return $this->hasMany(Cameras::class);
    }











    public function apartments(): HasMany {


        return $this->hasMany(Apartments::class);
    }





    public function riads(): HasMany {


        return $this->hasMany(Riads::class);
    }

    public function terrains(): HasMany {


        return $this->hasMany(Terrains::class);
    }


    public function villas(): HasMany {


        return $this->hasMany(Villas::class);
    }






    // Loisirs


    public function activities(): HasMany {


        return $this->hasMany(Activities::class);
    }








    // Materiels


    public function electricaltools(): HasMany {


        return $this->hasMany(Electricaltools::class);
    }



    public function mechanicaltools(): HasMany {


        return $this->hasMany(Mechanicaltools::class);
    }






    // Services

    public function services(): HasMany {


        return $this->hasMany(Service::class);
    }



    // Vehicules


    public function boats(): HasMany {


        return $this->hasMany(Boats::class);
    }




    public function caravans(): HasMany {


        return $this->hasMany(Caravans::class);
    }


    public function cars(): HasMany {


        return $this->hasMany(Cars::class);
    }




    public function motos(): HasMany {


        return $this->hasMany(Motos::class);
    }


    public function scooters(): HasMany {


        return $this->hasMany(Scooters::class);
    }


    public function taxiaeroports(): HasMany {


        return $this->hasMany(Taxiaeroports::class);
    }


    public function transportations(): HasMany {


        return $this->hasMany(Transportations::class);
    }


    public function velos(): HasMany {


        return $this->hasMany(Velos::class);
    }












    public function password(): Attribute
    {
        return Attribute::make(
            set: fn(string $value) => Hash::make($value)
        );
    }

    /**
     * Send the password reset notification.
     *
     * @param string $token
     * @return void
     */
    public function sendPasswordResetNotification($token)
    {
        $this->notify(new ResetPasswordNotification($token));
    }

    public function scopeName(Builder $query, string $value): Builder
    {
        return $query->where('users.name', 'LIKE', "%{$value}%", 'or');
    }

    public function scopeEmail(Builder $query, string $value): Builder
    {
        return $query->where('users.email', 'LIKE', "%{$value}%", 'or');
    }

    public function scopeRoles(Builder $query, string $value): Builder
    {
        return $query->orWhereHas('roles', function ($query) use ($value) {
            $query->where('roles.name', 'LIKE', "%$value%");
        });
    }

    /**
     * @return bool|null
     * @throws \Exception
     */
    public function delete(): bool|null
    {
        if ($this->id === auth()->id()) {
            // @todo Should be ConstraintException
            throw new Exception('You cannot delete yourself.');
        }

        return parent::delete();
    }
}

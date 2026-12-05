<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Listing;
use App\Models\Payment;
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
        'subscription_notice_for' => 'datetime',
        'is_verified' => 'boolean',
    ];

    /** Shown as HTML on rents.ma: cleaned when saved (App\Support\ArticleHtml::cleanSeller) */
    public function setDescriptionAttribute($value): void
    {
        $this->attributes['description'] = \App\Support\ArticleHtml::cleanSeller($value);
    }

    public function isApproved(): bool
    {
        return $this->admin_status === self::APPROVED;
    }

    // ---- Phase 3B: subscription (200 DH / month, recorded by the super-admin) ----

    /** Stores that never pay (the owner's own stores). */
    public const FREE = 'free';

    public static function graceDays(): int
    {
        return \App\Support\SubscriptionSettings::get()->graceDays();
    }

    /**
     * Query condition: the store's listings may be online, subscription-wise. Free stores always;
     * others until the end of the paid (or free) month plus the grace days. Based on the dates, so
     * it is right even if the daily check didn't run.
     */
    public static function whereSubscriptionLive($query, string $table = 'onlinestores')
    {
        return $query->where(function ($q) use ($table) {
            $q->where($table . '.subscription_status', self::FREE)
              ->orWhere($table . '.subscription_ends_at', '>=', now()->subDays(self::graceDays()));
        });
    }

    public function isSubscriptionLive(): bool
    {
        if ($this->subscription_status === self::FREE) {
            return true;
        }
        return $this->subscription_ends_at && $this->subscription_ends_at->gte(now()->subDays(self::graceDays()));
    }

    /** When the listings get hidden if nothing is paid (end of the month + grace days). */
    public function hiddenFrom(): ?\Illuminate\Support\Carbon
    {
        return $this->subscription_ends_at?->copy()->addDays(self::graceDays());
    }

    /**
     * Where the store is in its paid month, for the daily check and the store app:
     * none | remind_7 | remind_1 | overdue (ended, grace days) | hidden. Free stores: none.
     */
    public function subscriptionStage(): string
    {
        if ($this->subscription_status === self::FREE || !$this->subscription_ends_at || !$this->isApproved()) {
            return 'none';
        }
        $end = $this->subscription_ends_at;
        $now = now();
        if ($now->gte($this->hiddenFrom())) {
            return 'hidden';
        }
        if ($now->gte($end)) {
            return 'overdue';
        }
        if ($now->gte($end->copy()->subDay())) {
            return 'remind_1';
        }
        if ($now->gte($end->copy()->subDays(7))) {
            return 'remind_7';
        }
        return 'none';
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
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

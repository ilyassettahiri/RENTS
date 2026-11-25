<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


use App\Models\Review;
use App\Models\Favorite;
use App\Models\Listingsimg;
use App\Models\Reservation;
use App\Models\Onlinestore;


class Listing extends Model
{
    // "Delete" hides a listing (deleted_at) so its bookings and reviews keep their history.
    use SoftDeletes;

    /**
     * Statuses shown on the public site and open for booking. Any other status (the
     * dashboard's "Pause" sets "inactive") hides the listing from public lists and refuses
     * bookings; its own page still opens and says it's unavailable (HidePausedListings).
     */
    public const PUBLIC_STATUSES = ['active', 'rented'];

    /**
     * Moderation by the rents.ma team (admin_status): a suspended listing stays off the site even
     * if its company sets it active again; only an admin restores it. Other admin_status values
     * (the column's default "pending_review"...) don't hide anything.
     */
    public const ADMIN_SUSPENDED = 'suspended';

    /**
     * Prices per hour, tour or trip (horse rides, sandboarding trips, airport transfers) are for one
     * booking on one date: counted once, not per day. The site sends such bookings as a one-day
     * range (date -> next day). Same rule on the site: src/utils/price-display.js isPerBooking.
     */
    public const PER_BOOKING_UNITS = ['hour', 'tour', 'trip'];

    /** Booking statuses that still need the listing: it can't be deleted while one exists. */
    public const OPEN_BOOKING_STATUSES = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];

    public function openBookingsCount(): int
    {
        return Reservation::where('listing_id', $this->id)->whereIn('status', self::OPEN_BOOKING_STATUSES)->count();
    }

    /**
     * The store a new booking of this listing belongs to: the listing's store when it is the
     * owner's, else the owner's store, else none (null). Before, a listing without a store saved
     * the owner's account ID as the store ID, which pointed to another store or to nothing.
     */
    public function bookingStoreId(): ?int
    {
        if ($this->onlinestore_id && Onlinestore::whereKey($this->onlinestore_id)->where('user_id', $this->user_id)->exists()) {
            return (int) $this->onlinestore_id;
        }
        $own = Onlinestore::where('user_id', $this->user_id)->orderBy('id')->value('id');
        return $own ? (int) $own : null;
    }

    /** Message shown when deletion is refused, or null when the listing can be deleted. */
    public function deleteBlockedReason(): ?string
    {
        $open = $this->openBookingsCount();
        if ($open === 0) {
            return null;
        }
        return "This listing has {$open} upcoming or active " . ($open === 1 ? 'booking' : 'bookings')
            . ': cancel or complete ' . ($open === 1 ? 'it' : 'them') . ' first, or pause the listing instead.';
    }

    public function isPerBooking(): bool
    {
        return in_array(strtolower(trim((string) $this->per)), self::PER_BOOKING_UNITS, true);
    }

    public function isPubliclyVisible(): bool
    {
        return in_array($this->status, self::PUBLIC_STATUSES, true) && $this->admin_status !== self::ADMIN_SUSPENDED
            && $this->storeIsApproved() && $this->storeSubscriptionLive();
    }

    /** The store's subscription is paid (or free, or in its grace days): phase 3B. */
    public function storeSubscriptionLive(): bool
    {
        return $this->onlinestore_id && Onlinestore::whereSubscriptionLive(
            \Illuminate\Support\Facades\DB::table('onlinestores')->where('id', $this->onlinestore_id)
        )->exists();
    }

    /** The listing's store is approved (a new company's listings wait for approval). */
    public function storeIsApproved(): bool
    {
        return $this->onlinestore_id
            && \Illuminate\Support\Facades\DB::table('onlinestores')->where('id', $this->onlinestore_id)
                ->where('admin_status', Onlinestore::APPROVED)->exists();
    }



   protected $guarded = ['id', 'created_at', 'updated_at'];



    public function listable()
    {
        return $this->morphTo();
    }


    public function listingsimg(): HasMany {


        return $this->hasMany(Listingsimg::class);
    }

    // Public reviews only: the seller can hide or archive a review from the dashboard, and those
    // must not show on rents.ma or count in the rating. The seller's own review pages query the
    // Review model directly, so they still see every review.
    public function review(): HasMany {
        return $this->hasMany(Review::class)->where('status', 'published');
    }



    public function collection(): BelongsTo {

        return $this->belongsTo(Collection::class);

    }


    public function reservation(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'listing_id');
    }

    public function discount(): BelongsTo {

        return $this->belongsTo(Discount::class);

    }


    public function user(): belongsTo {

        return $this->belongsTo(User::class);

    }


    public function seller()
    {
        return $this->belongsTo(User::class, 'user_id');
    }



    public function discounts()
    {
        return $this->belongsToMany(Discount::class, 'discount_listing');
    }


}

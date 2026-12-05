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

    /** Shown as HTML on rents.ma: cleaned when saved (App\Support\ArticleHtml::cleanSeller) */
    public function setDescriptionAttribute($value): void
    {
        $this->attributes['description'] = \App\Support\ArticleHtml::cleanSeller($value);
    }

    /**
     * rents.ma's own phone number (digits) and the address the portal's create form used to fill in
     * (until 2026-12-03). A company that kept them published listings whose calls and WhatsApp
     * messages went to rents.ma. A browser tab opened before that deploy still sends them, so they
     * are replaced on save with the company's own details (see replaceRentsDefaults).
     */
    public const RENTS_PHONE_DIGITS = '673044836';
    public const OLD_DEFAULT_ADDRESS = 'Agadir, Tamraght 80023';
    public const OLD_DEFAULT_ZIP = '80023';

    protected static function booted(): void
    {
        static::saving(function (Listing $listing) {
            if ($changed = $listing->replaceRentsDefaults()) {
                \Illuminate\Support\Facades\Log::info('Listing: rents.ma default details replaced with the company\'s', [
                    'listing_id' => $listing->id, 'onlinestore_id' => $listing->onlinestore_id, 'fields' => $changed,
                ]);
            }
        });
    }

    /**
     * On a company's listing, swaps rents.ma's phone for the company's (store phone, else the
     * owner's) and the old Tamraght default address for the store's. rents.ma's own free stores
     * keep them: those listings are rents.ma's. Nothing changes when no replacement is known.
     * Returns the fields replaced ("phone", "address"), without saving.
     */
    public function replaceRentsDefaults(): array
    {
        $phoneIsOurs = self::isRentsPhone($this->phone);
        $addressIsOurs = trim((string) $this->address) === self::OLD_DEFAULT_ADDRESS;
        if (!$phoneIsOurs && !$addressIsOurs) {
            return [];
        }

        $store = $this->onlinestore_id
            ? Onlinestore::withoutGlobalScopes()->find($this->onlinestore_id)
            : null;
        $store ??= $this->user_id ? Onlinestore::withoutGlobalScopes()->where('user_id', $this->user_id)->first() : null;
        if (!$store || \App\Support\StoreVerification::exempt($store)) {
            return [];
        }

        $changed = [];

        if ($phoneIsOurs) {
            $owner = $this->user_id ? User::find($this->user_id) : null;
            $phone = collect([$store->phone, $owner?->phone_number])
                ->map(fn ($p) => trim((string) $p))
                ->first(fn ($p) => $p !== '' && !self::isRentsPhone($p));
            if ($phone) {
                $this->phone = $phone;
                $changed[] = 'phone';
            }
        }

        $storeAddress = trim((string) $store->address);
        if ($addressIsOurs && $storeAddress !== '' && $storeAddress !== self::OLD_DEFAULT_ADDRESS) {
            $this->address = $storeAddress;
            if ($store->city && strcasecmp((string) $this->city, 'tamraght') === 0) {
                $this->city = $store->city;
            }
            if ((string) $this->zip === self::OLD_DEFAULT_ZIP) {
                $this->zip = $store->zip ?: null;
            }
            $changed[] = 'address';
        }

        return $changed;
    }

    public static function isRentsPhone($phone): bool
    {
        return str_contains(preg_replace('/\D/', '', (string) $phone), self::RENTS_PHONE_DIGITS);
    }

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

    /**
     * Weekly and monthly prices (2026-12-03): optional lower prices per day, used from 7 and from
     * 30 days. Only for prices per day or per night. Same rule on the site:
     * src/utils/price-display.js (dailyRateFor). Empty = the normal price whatever the length.
     */
    public const WEEKLY_FROM_DAYS = 7;
    public const MONTHLY_FROM_DAYS = 30;
    public const LONG_STAY_UNITS = ['day', 'night', ''];

    /** Prices per week / month / year are counted in started weeks, months, years (rentalTotal). */
    public const DAYS_PER_UNIT = ['week' => 7, 'month' => 30, 'year' => 365];

    /** Weekly / monthly prices apply to this listing's unit (per day or per night). */
    public function supportsLongStayPrices(): bool
    {
        return in_array(strtolower(trim((string) $this->per)), self::LONG_STAY_UNITS, true);
    }

    /** ['weekly' => ?float, 'monthly' => ?float]: only positive prices not above the normal one. */
    public function longStayPrices(): array
    {
        $base = (float) $this->price;
        $clean = function ($value) use ($base) {
            $value = $value === null || $value === '' ? 0.0 : (float) $value;
            return $value > 0 && ($base <= 0 || $value <= $base) ? round($value, 2) : null;
        };

        return $this->supportsLongStayPrices()
            ? ['weekly' => $clean($this->weekly_price), 'monthly' => $clean($this->monthly_price)]
            : ['weekly' => null, 'monthly' => null];
    }

    /**
     * weekly_price / monthly_price for listing cards (search, home, store pages): works with a
     * Listing or a plain row; null when not set or not usable (see longStayPrices).
     */
    public static function longStayAttributes($row): array
    {
        $l = $row instanceof self ? $row : (new self())->forceFill([
            'price' => $row->price ?? null, 'per' => $row->per ?? null,
            'weekly_price' => $row->weekly_price ?? null, 'monthly_price' => $row->monthly_price ?? null,
        ]);
        $p = $l->longStayPrices();

        return ['weekly_price' => $p['weekly'], 'monthly_price' => $p['monthly']];
    }

    /** Price per day for a rental of $days days: monthly from 30 days, weekly from 7, else normal. */
    public function dailyRateFor(int $days): float
    {
        ['weekly' => $weekly, 'monthly' => $monthly] = $this->longStayPrices();
        if ($monthly !== null && $days >= self::MONTHLY_FROM_DAYS) {
            return $monthly;
        }
        if ($weekly !== null && $days >= self::WEEKLY_FROM_DAYS) {
            return $weekly;
        }

        return (float) $this->price;
    }

    /** Price of a rental before any discount code: once for per-booking units, else days x rate. */
    public function rentalTotal(int $days): float
    {
        if ($this->isPerBooking()) {
            return (float) $this->price;
        }
        $days = max(1, $days);

        // Prices per week / month / year: started weeks / months / years. They were multiplied by
        // the number of days, so a 3,000 MAD-per-week villa booked for 7 days came to 21,000 MAD.
        $per = strtolower(trim((string) $this->per));
        if (isset(self::DAYS_PER_UNIT[$per])) {
            return round((int) ceil($days / self::DAYS_PER_UNIT[$per]) * (float) $this->price, 2);
        }

        return round($days * $this->dailyRateFor($days), 2);
    }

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

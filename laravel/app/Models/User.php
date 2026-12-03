<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Hash;
use App\Notifications\Auth\ResetPasswordNotification;
//use Laravel\Passport\HasApiTokens;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;
use Illuminate\Database\Eloquent\Relations\HasMany;

use App\Models\Reviewreply;



use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Contracts\Translation\HasLocalePreference;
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







class User extends Authenticatable implements MustVerifyEmail, HasLocalePreference
{
    use HasApiTokens, HasRoles, Notifiable;

   protected $guarded = ['id', 'created_at', 'updated_at'];

   protected $guard_name = 'api';

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
    ];

    /** Account statuses that block sign-in and every signed-in request (admin.rents.ma > suspend). */
    public const BLOCKED_STATUSES = ['suspended', 'banned'];

    public function isBlocked(): bool
    {
        return in_array($this->status, self::BLOCKED_STATUSES, true);
    }

    /** Called after a successful sign-in: when and from where (shown in the admin dashboard). */
    public function recordLogin(?string $ip): void
    {
        $this->forceFill(['last_login_at' => now(), 'last_login_ip' => $ip])->saveQuietly();
    }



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



    public function onlinestore(): \Illuminate\Database\Eloquent\Relations\HasOne {
        // Always the account's own store, approved or not (public pages hide unapproved stores
        // from store lists, not from a booking's or a listing's details).
        return $this->hasOne(Onlinestore::class)->withoutGlobalScope(\App\Http\Middleware\HidePausedListings::STORE_SCOPE);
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
    /**
     * Language of the emails Laravel sends to this account (notifications and the shared mail
     * layout): French for French-speaking nationalities, like the booking emails.
     */
    public function preferredLocale(): string
    {
        return $this->chosenLocale() ?? \App\Mail\ReviewRequestMail::languageFor($this->nationality);
    }

    // Language the account chose in the seller portal ("fr" / "en"), or null when never chosen
    // (2026-12-03, users.locale). Wins over the nationality rules below.
    public function chosenLocale(): ?string
    {
        $locale = strtolower(trim((string) ($this->attributes['locale'] ?? '')));

        return in_array($locale, ['fr', 'en'], true) ? $locale : null;
    }

    // Language of the emails to a store owner: from their nationality like customers, but French
    // when none is set (every store operates in Morocco). Those emails were English only.
    public function sellerLocale(): string
    {
        if ($chosen = $this->chosenLocale()) {
            return $chosen;
        }

        return trim((string) $this->nationality) === '' ? 'fr' : $this->preferredLocale();
    }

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

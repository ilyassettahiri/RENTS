<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


/**
 * @property int                                                         $id
 * @property string                                                      $name
 * @property string|null                                                 $description
 *
 * @property \Illuminate\Database\Eloquent\Collection|\App\Models\Item[] $items
 */
class Customer extends Model
{
    // "Delete" hides a customer (deleted_at) so their bookings stay intact.
    use SoftDeletes;

       protected $guarded = ['id', 'created_at', 'updated_at'];



    public function user(): BelongsTo {

        return $this->belongsTo(User::class);

    }

   // ✅ Centralized Listing Link
    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class)->withTrashed();
    }

    public function scopeName(Builder $query, string $value): Builder
    {
        return $query->where('customers.name', 'LIKE', "%{$value}%", 'or');
    }

    public function scopeDescription(Builder $query, string $value): Builder
    {
        return $query->where('customers.description', 'LIKE', "%{$value}%", 'or');
    }






    public function renter()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // The Rental Agency/Shop Owner
    public function vendor()
    {
        return $this->belongsTo(User::class, 'seller_id');
    }




    /**
     * @return bool|null
     * @throws \Exception
     */

}

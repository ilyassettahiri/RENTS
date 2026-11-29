<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** One line of the activity history (see App\Support\Activity). */
class ActivityLog extends Model
{
    protected $table = 'activity_log';

    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = [
        'details' => 'array',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

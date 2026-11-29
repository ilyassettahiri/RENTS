<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A problem reported by a traveller about a company or a listing (admin.rents.ma > Reports). */
class Report extends Model
{
    public const REASONS = ['not_as_described', 'no_show', 'different_price', 'safety', 'scam', 'other'];

    /** Labels used in the team's email (French) and the admin (English). */
    public const LABELS_FR = [
        'not_as_described' => 'Pas conforme à l\'annonce',
        'no_show' => 'Le loueur ne s\'est pas présenté',
        'different_price' => 'Prix différent demandé',
        'safety' => 'Problème de sécurité',
        'scam' => 'Arnaque suspectée',
        'other' => 'Autre',
    ];

    protected $guarded = ['id'];

    protected $casts = ['resolved_at' => 'datetime'];

    public function store()
    {
        return $this->belongsTo(Onlinestore::class, 'onlinestore_id');
    }

    public function listing()
    {
        return $this->belongsTo(Listing::class, 'listing_id');
    }
}

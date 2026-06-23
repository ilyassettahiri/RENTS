<?php

namespace App\Models;

use Exception;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;



use App\Models\Faqsubject;



class Faq extends Model
{


   protected $guarded = ['id', 'created_at', 'updated_at'];





    public function faqsubject(): BelongsTo {


        return $this->belongsTo(Faqsubject::class);

    }



}

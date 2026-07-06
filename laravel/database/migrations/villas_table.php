<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('villas', function (Blueprint $table) {
            $table->id();






            $table->unsignedSmallInteger('rooms')->nullable();
            $table->unsignedSmallInteger('living_rooms')->nullable();
            $table->unsignedInteger('surface')->nullable();
            $table->unsignedTinyInteger('floors')->nullable();
            $table->unsignedSmallInteger('bedrooms')->nullable();
            $table->unsignedSmallInteger('bathrooms')->nullable();

            // Single String Characteristics
            $table->string('security_system')->nullable();
            $table->string('equipped_kitchen')->nullable();
            $table->string('view')->nullable();


            $table->string('amenities')->nullable();

            $table->string('facilities')->nullable();
            $table->string('services')->nullable();


            $table->index(['surface', 'rooms']);



            $table->string('more_details')->nullable();


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('villas');
    }
};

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
            $table->text('equipped_kitchen')->nullable();
            $table->string('view')->nullable();


            $table->text('amenities')->nullable();

            $table->text('facilities')->nullable();
            $table->text('services')->nullable();


            $table->index(['surface', 'rooms']);



            $table->text('more_details')->nullable();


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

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
        Schema::create('apartments', function (Blueprint $table) {
            $table->id();





            $table->string('security_system')->nullable();
            $table->string('equipped_kitchen')->nullable();
            $table->string('view')->nullable();

            $table->unsignedSmallInteger('rooms')->nullable();
            $table->unsignedSmallInteger('living_rooms')->nullable();
            $table->unsignedInteger('surface')->nullable();
            $table->unsignedSmallInteger('bedrooms')->nullable()->index();;
            $table->unsignedSmallInteger('bathrooms')->nullable();

            $table->string('amenities')->nullable();


            $table->string('services')->nullable();

            $table->string('facilities')->nullable();



            $table->string('more_details')->nullable();


            $table->boolean('has_elevator')->default(false)->index();
            $table->boolean('has_parking')->default(false)->index();
            $table->boolean('is_furnished_kitchen')->default(false);


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('apartments');
    }
};

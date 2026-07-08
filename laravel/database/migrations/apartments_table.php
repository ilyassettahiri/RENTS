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







            $table->unsignedSmallInteger('rooms')->nullable();
            $table->unsignedSmallInteger('living_rooms')->nullable();
            $table->unsignedInteger('surface')->nullable();
            $table->unsignedSmallInteger('bedrooms')->nullable()->index();;
            $table->unsignedSmallInteger('bathrooms')->nullable();

            $table->string('security_system')->nullable();
            $table->text('equipped_kitchen')->nullable();
            $table->string('view')->nullable();

            $table->text('amenities')->nullable();


            $table->text('services')->nullable();

            $table->text('facilities')->nullable();


            $table->unsignedTinyInteger('floors')->nullable();

            $table->boolean('has_elevator')->default(false)->index();
            $table->boolean('has_parking')->default(false)->index();
            $table->boolean('is_furnished_kitchen')->default(false);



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
        Schema::dropIfExists('apartments');
    }
};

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
        Schema::create('transportations', function (Blueprint $table) {
            $table->id();


            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('type')->nullable();
            $table->unsignedTinyInteger('passengers')->nullable();
            $table->unsignedTinyInteger('luggage')->nullable();
            $table->string('duration')->nullable();


            $table->string('driver_name')->nullable();
            $table->string('driver_contact')->nullable();
            $table->string('language')->nullable();
            $table->string('amenities')->nullable();


            $table->boolean('alcohol_friendly')->default(true);
            $table->boolean('food_allowed')->default(true);
            $table->boolean('wheelchair_accessible')->default(true);


            $table->index(['brand', 'model']);
            $table->index('type');

            $table->string('more_details')->nullable();


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transportations');
    }
};

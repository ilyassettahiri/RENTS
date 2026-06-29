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
        Schema::create('taxiaeroports', function (Blueprint $table) {
            $table->id();



            $table->string('brand_name')->nullable();
            $table->string('type')->nullable();
            $table->string('driver_name')->nullable();
            $table->string('driver_contact')->nullable();
            $table->string('model')->nullable();
            $table->string('vehicle_number')->nullable();
            $table->string('passengers')->nullable();
            $table->string('luggage')->nullable();
            $table->string('storage')->nullable();
            $table->string('language')->nullable();
            $table->string('more_details')->nullable();


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('taxiaeroports');
    }
};

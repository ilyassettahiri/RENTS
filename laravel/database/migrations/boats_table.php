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
        Schema::create('boats', function (Blueprint $table) {
            $table->id();





            $table->string('navigation')->nullable();

            $table->string('boat_type')->nullable();
            $table->string('brand_name')->nullable();
            $table->string('capacity')->nullable();
            $table->string('cabins')->nullable();
            $table->string('bathrooms')->nullable();
            $table->string('cruising_time')->nullable();
            $table->string('length')->nullable();
            $table->string('security')->nullable();
            $table->string('kitchen_equipment')->nullable();
            $table->string('berths_in_cabin')->nullable();

            $table->string('more_details')->nullable();



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('boats');
    }
};

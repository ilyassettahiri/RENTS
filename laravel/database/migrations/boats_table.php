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
            $table->unsignedSmallInteger('capacity')->nullable();
            $table->unsignedSmallInteger('cabins')->nullable();
            $table->unsignedSmallInteger('bathrooms')->nullable();
            $table->string('cruising_time')->nullable();
            $table->decimal('length')->nullable();
            $table->string('security')->nullable();
            $table->text('kitchen_equipment')->nullable();
            $table->unsignedSmallInteger('berths_in_cabin')->nullable();

            $table->string('more_details')->nullable();


            $table->index('boat_type');
            $table->index('brand_name');


            $table->text('security_features_list')->nullable();

            $table->text('navigation_equipment_list')->nullable();



            $table->boolean('includes_captain_or_skipper')->default(false)->index();
            $table->boolean('requires_license')->default(true)->index();
            $table->boolean('has_fuel_included')->default(false);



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

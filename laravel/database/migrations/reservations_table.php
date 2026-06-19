<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->id();

            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->enum('status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed'])->default('pending');
            $table->enum('admin_status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed', 'accepted', 'rejected'])->default('pending');
            $table->date('reservationstart')->nullable();
            $table->date('reservationsend')->nullable();
            $table->string('checkout_id')->nullable();
            $table->string('category')->nullable();
            $table->string('listings_thumb')->nullable();
            $table->string('listings_title')->nullable();
            $table->string('listings_price')->nullable();
            $table->string('url')->unique()->nullable();

            $table->string('phone', 15)->nullable();

            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();

            $table->string('address')->nullable();
            $table->string('city')->nullable();

            $table->string('total_paid')->nullable();

            $table->string('total_vat')->nullable();

            $table->string('adults')->nullable();
            $table->string('children')->nullable();


            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('onlinestore_id')->nullable();
            $table->foreignId('landingpage_id')->nullable();
            $table->foreignId('discount_id')->nullable();

            $table->foreignId('shipping_id')->nullable();
            $table->foreignId('vat_id')->nullable();



            $table->foreignId('listing_id')->nullable();










            $table->foreignId('surf_id')->nullable();




            $table->foreignId('camera_id')->nullable();

            $table->foreignId('tour_id')->nullable();


            $table->foreignId('excursion_id')->nullable();
















            $table->foreignId('apartment_id')->nullable();



            $table->foreignId('riad_id')->nullable();

            $table->foreignId('villa_id')->nullable();

            $table->foreignId('activity_id')->nullable();






            $table->foreignId('electricaltool_id')->nullable();

            $table->foreignId('mechanicaltool_id')->nullable();



            $table->foreignId('service_id')->nullable();

            $table->foreignId('boat_id')->nullable();

            $table->foreignId('caravan_id')->nullable();
            $table->foreignId('car_id')->nullable();

            $table->foreignId('moto_id')->nullable();
            $table->foreignId('scooter_id')->nullable();
            $table->foreignId('taxiaeroport_id')->nullable();
            $table->foreignId('transportation_id')->nullable();
            $table->foreignId('velo_id')->nullable();



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('reservations');
    }
};

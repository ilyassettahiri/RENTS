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
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->unsignedTinyInteger('age')->nullable(); // ⚡ optimization: unsignedTinyInteger uses only 1 byte (0-255)
            $table->string('nationality', 100)->nullable();

            // Core Rental Workflow States
            $table->enum('status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed'])->default('pending')->index(); // ⚡ Added index
            $table->enum('admin_status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed', 'accepted', 'rejected'])->default('pending')->index(); // ⚡ Added index

            // ⚡ CRITICAL RENTAL FIX: Changed from date() to dateTime() to support hourly drop-off/pick-up timings!
            $table->dateTime('reservationstart')->nullable();
            $table->dateTime('reservationsend')->nullable();

            // Transaction Tracking
            $table->string('checkout_id')->nullable()->unique(); // ⚡ Unique index for fast redirect router lookups
            $table->enum('payment_method', ['creditcard', 'ondelivery'])->default('ondelivery');

            // Logistics & Communications
            $table->string('phone', 30)->nullable(); // ⚡ Increased from 15 to 30 to support long international country codes safely
            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();
            $table->string('address')->nullable(); // Hotel / Riad / Stay location
            $table->string('city')->nullable();

            // Financial Metrics
            $table->decimal('total_paid', 10, 2)->nullable();
            $table->decimal('total', 10, 2)->nullable();

            $table->decimal('total_vat', 10, 2)->nullable();

            // Capacity Details
            $table->string('adults')->nullable();
            $table->string('children')->nullable();

            // Relations & Foreign Constraints
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('onlinestore_id')->nullable();
            $table->foreignId('discount_id')->nullable();
            $table->foreignId('shipping_id')->nullable();
            $table->foreignId('vat_id')->nullable();
            $table->foreignId('listing_id')->nullable()->index(); // ⚡ Added index for blazing-fast inventory checking
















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

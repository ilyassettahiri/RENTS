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



            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->unsignedTinyInteger('age')->nullable(); // ⚡ optimization: unsignedTinyInteger uses only 1 byte (0-255)
            $table->string('nationality', 100)->nullable();


            // ⚡ CRITICAL RENTAL FIX: Changed from date() to dateTime() to support hourly drop-off/pick-up timings!
            $table->dateTime('reservationstart')->nullable();
            $table->dateTime('reservationsend')->nullable();

            // Transaction Tracking
            $table->string('checkout_id')->nullable()->unique(); // ⚡ Unique index for fast redirect router lookups

            // Payment Configuration
            $table->enum('payment_method', ['creditcard', 'cmi', 'ondelivery', 'bank_transfer'])->default('ondelivery');

            // ⚡ OPERATIONAL RENTAL STATUSES
            $table->enum('status', [
                'pending',         // New booking request / pending confirmation
                'upcoming',        // Confirmed booking for future date
                'starting_today',  // Vehicle scheduled for pickup today
                'active',          // Vehicle currently out with customer
                'ending_today',    // Vehicle due back today
                'overdue',         // Return time passed, not checked in
                'completed',       // Rental closed out cleanly
                'canceled',        // Canceled prior to pickup
                'rejected'         // Agency declined booking
            ])->default('pending')->index();

            // Decoupled Financial Lifecycle
            $table->enum('payment_status', [
                'unpaid',
                'deposit_paid',
                'paid',
                'partially_refunded',
                'refunded'
            ])->default('unpaid')->index();

            // Super Admin Compliance & Escalation Status
            $table->enum('admin_status', [
                'approved',
                'flagged',
                'under_review',
                'resolved'
            ])->default('approved')->index();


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
            $table->unsignedTinyInteger('persons')->nullable();
            $table->unsignedTinyInteger('guests')->nullable();

            // Relations & Foreign Constraints
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('onlinestore_id')->nullable();
            $table->foreignId('discount_id')->nullable();
            $table->foreignId('shipping_id')->nullable();
            $table->foreignId('vat_id')->nullable();
            $table->foreignId('listing_id')->nullable()->index(); // ⚡ Added index for blazing-fast inventory checking




            // FIXED: Added seller_id to allow instant, clean isolation of bookings in shop dashboards
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();

            // FIXED: Added customer_id to bind this transaction directly back to the local vendor CRM profile
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();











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

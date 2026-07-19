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


        Schema::create('discounts', function (Blueprint $table) {
            $table->id();


            // Relations & Multi-Vendor Tenant Security
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // Creator account

            // FIXED: Added vendor_id to isolate promotion codes to their specific marketplace shop
            $table->foreignId('vendor_id')->constrained('users')->cascadeOnDelete();

            // Promo Configuration
            $table->string('code')->index(); // Added index for rapid lookup when applying a coupon at checkout
            $table->enum('type', ['percentage', 'fixed'])->default('percentage'); // Explicitly states discount application method

            // FIXED: Switched from generic strings to optimized financial decimals for clean calculation execution
            $table->decimal('discountvalue', 10, 2);
            $table->decimal('purchaseamount', 10, 2)->nullable(); // Minimum required purchase amount to trigger coupon

            $table->string('per')->nullable(); // Scope identifier
            $table->string('currency')->default('DH')->nullable();
            $table->string('typeb')->nullable();
            $table->string('applies_to')->nullable(); // Target identifier (e.g., 'all', 'specific_listings', 'collections')
            $table->string('requirements')->nullable();

            // FIXED: Cleaned up the enums to mirror authentic coupon states instead of checkout terms
            $table->enum('status', ['active', 'inactive', 'draft', 'expired', 'archived'])->default('draft')->index();
            $table->enum('admin_status', ['pending', 'accepted', 'rejected'])->default('pending')->index();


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
        Schema::dropIfExists('discounts');
    }

};

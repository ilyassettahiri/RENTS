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
        Schema::create('customers', function (Blueprint $table) {
            $table->id();




            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            // Customer Identity Details
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->unsignedTinyInteger('age')->nullable(); // ⚡ optimization: 1-byte allocation for light memory footprints
            $table->string('nationality', 100)->nullable();

            $table->string('profile_image')->default('/logo/admin.jpg')->nullable();


            $table->enum('status', [
                'lead',
                'active',
                'inactive',
                'vip',
                'archived'
            ])->default('lead')->index();

            $table->enum('admin_status', [
                'pending_verification',
                'verified',
                'flagged',
                'blacklisted'
            ])->default('pending_verification')->index();

            // Logistics & Contact Points
            $table->string('phone', 30)->nullable(); // ⚡ Expanded to 30 to protect against long international phone string truncations
            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();
            $table->string('address')->nullable(); // Matches drop-off stay locations
            $table->string('city')->nullable();

            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();

            // FIXED: Changed from listing_id to seller_id (references the seller's user ID)
            // This isolates customer lists per rental agency shop
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();

            $table->unique(['user_id', 'seller_id']);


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
        Schema::dropIfExists('customers');
    }
};

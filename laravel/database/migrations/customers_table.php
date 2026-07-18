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






            // Customer Identity Details
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->unsignedTinyInteger('age')->nullable(); // ⚡ optimization: 1-byte allocation for light memory footprints
            $table->string('nationality', 100)->nullable();

            // Customer Account Lifecycle States
            $table->enum('status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed'])->default('pending')->index(); // ⚡ Added index
            $table->enum('admin_status', ['checking out','boosted','refunded','active', 'inactive', 'pending', 'draft', 'archived', 'deleted', 'canceled','paid', 'completed', 'accepted', 'rejected'])->default('pending')->index(); // ⚡ Added index

            // Logistics & Contact Points
            $table->string('phone', 30)->nullable(); // ⚡ Expanded to 30 to protect against long international phone string truncations
            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();
            $table->string('address')->nullable(); // Matches drop-off stay locations
            $table->string('city')->nullable();

            // Relational Scaffolding
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('listing_id')->nullable()->index(); // ⚡ Added index for customer-by-listing segmentation queries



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

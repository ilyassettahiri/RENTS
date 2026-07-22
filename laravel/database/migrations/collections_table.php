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
        Schema::create('collections', function (Blueprint $table) {
            $table->id();

            // Collection Identity Properties
            $table->string('name')->nullable();
            $table->string('picture')->nullable();
            $table->string('per')->nullable(); // Rent period baseline (e.g., 'day', 'hour')
            $table->string('currency')->default('DH')->nullable();
            $table->string('typeb')->nullable();
            $table->text('description')->nullable();


            $table->enum('status', [
                'draft',
                'active',
                'inactive',
                'hidden',
                'archived'
            ])->default('draft')->index();

            $table->enum('admin_status', [
                'pending_review',
                'approved',
                'rejected',
                'suspended'
            ])->default('pending_review')->index();

            // Regional & Capacity Scoping
            $table->string('secteur')->nullable(); // e.g., 'Gueliz', 'Hivernage', 'Agadir Marina'

            // OPTIMIZATION: Switched sizing parameters to unsigned integers for calculation speed
            $table->unsignedTinyInteger('adults_count')->nullable();
            $table->unsignedTinyInteger('children_count')->nullable();
            $table->decimal('adults_price', 10, 2)->nullable();
            $table->decimal('children_price', 10, 2)->nullable();

            // Relations & Multi-Tenant Multi-Vendor Isolation Boundaries
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // Creator account

            // FIXED: Added explicit vendor foreign key mapping for lightning-fast catalog separation
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();

            $table->foreignId('onlinestore_id')->nullable();
            $table->foreignId('discount_id')->nullable();
            $table->foreignId('collection_id')->nullable(); // Self-referencing relationship layout
            $table->foreignId('detaillisting_id')->nullable();
            $table->foreignId('featurelisting_id')->nullable();
            $table->foreignId('guarantee_id')->nullable();
            $table->foreignId('shipping_id')->nullable();
            $table->foreignId('vat_id')->nullable();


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
        Schema::dropIfExists('collections');
    }
};

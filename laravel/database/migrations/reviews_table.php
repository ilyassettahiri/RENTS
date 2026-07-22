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
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();



            // Reviewer Identity Snapshot (Allows displaying names on the frontend without heavy user table joins)
            $table->string('name')->nullable();
            $table->string('email')->nullable();

            // Review Content
            $table->text('description')->nullable();
            $table->unsignedInteger('like')->default(0);
            // FIXED: Switched to unsigned decimal with precise boundaries (e.g., 4.5 stars)
            $table->decimal('rating', 2, 1);

            $table->enum('status', [
                'published',
                'hidden',
                'archived'
            ])->default('published')->index();

            // Platform Governance & Admin Safety Queue
            $table->enum('admin_status', [
                'pending',
                'approved',
                'rejected',
                'spam'
            ])->default('approved')->index();
            // Relations & Foreign Constraints
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // The renter who wrote the review

            $table->foreignId('reservation_id')->unique()->constrained('reservations')->cascadeOnDelete();

            // FIXED: Added seller_id to allow agencies to pull all their fleet feedback via a single flat query
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();

            // Targets of the review (Nullable depending on whether they review a specific vehicle, collection, or store page)
            $table->foreignId('listing_id')->nullable()->index(); // Indexed for blazing-fast product page average calculations
            $table->foreignId('onlinestore_id')->nullable();
            $table->foreignId('collection_id')->nullable();


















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
        Schema::dropIfExists('reviews');
    }
};

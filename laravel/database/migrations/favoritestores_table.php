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
        Schema::create('favoritestores', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seller_id');



            // Clean Bookmark Lifecycle Status
            $table->enum('status', [
                'active',   // Actively following store
                'muted',    // Saved store, but notifications turned off
                'archived', // Hidden in user archive
                'removed'   // Soft-removed by user or store closed
            ])->default('active')->index();


           $table->foreignId('onlinestore_id')->constrained('onlinestores')->cascadeOnDelete();
           $table->unique(['user_id', 'onlinestore_id']);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('favoritestores');
    }
};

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
        Schema::create('onlinestores', function (Blueprint $table) {
            $table->id();


            $table->string('url')->unique()->nullable();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('profile_picture')->nullable();
            $table->string('name')->nullable();

            $table->string('category')->nullable();


            $table->string('address')->nullable();
            $table->string('city')->nullable();

            $table->string('type')->nullable();
            $table->string('phone', 15)->nullable();
            $table->string('email')->nullable();

            $table->string('per')->nullable();


            $table->string('patente_number')->nullable();      // Tax ID / Numéro de Patente (Morocco legal)
            $table->string('cin_passport')->nullable();        // National ID or Passport Number for verification
            $table->string('legal_document')->nullable();

            $table->string('zip', 10)->nullable();
            $table->string('country')->default('Morocco')->nullable();

            $table->boolean('is_verified')->default(false);

            $table->text('description')->nullable();

            $table->string('meta_description')->nullable();

            $table->string('picture')->nullable();



            $table->enum('status', [
                'draft',
                'pending',
                'active',
                'inactive',
                'archived'
            ])->default('draft');

            $table->enum('admin_status', [
                'pending_review',
                'approved',
                'rejected',
                'suspended',
                'banned'
            ])->default('pending_review');

            $table->enum('subscription_status', [
                'free',
                'trial',
                'active',
                'past_due',
                'cancelled'
            ])->default('free');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('onlinestores');
    }
};

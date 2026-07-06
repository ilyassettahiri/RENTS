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
        Schema::create('boats', function (Blueprint $table) {
            $table->id();



            $table->string('brand')->nullable();

            $table->string('type')->nullable();


            $table->unsignedSmallInteger('capacity')->nullable();
            $table->unsignedSmallInteger('cabins')->nullable();
            $table->unsignedSmallInteger('bathrooms')->nullable();
            $table->decimal('length')->nullable();

            $table->string('cruising_time')->nullable();
            $table->string('security')->nullable();
            $table->text('kitchen_equipment')->nullable();

            $table->string('more_details')->nullable();


            $table->index(['type', 'brand']);




            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('boats');
    }
};

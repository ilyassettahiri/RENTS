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
        Schema::create('services', function (Blueprint $table) {
            $table->id();




            $table->string('type')->nullable();


            $table->unsignedTinyInteger('experience')->nullable();
             $table->string('education')->nullable();

            $table->string('package')->nullable();
            $table->string('delivery_time')->nullable();

            $table->string('certification')->nullable();


            $table->string('languages')->nullable();

            $table->string('availability')->nullable();

            $table->index(['type']);
            $table->string('more_details')->nullable();


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};

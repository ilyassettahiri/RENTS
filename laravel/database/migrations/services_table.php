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




            $table->string('type',50)->nullable();

            $table->string('languages')->nullable();
            $table->string('experience')->nullable();
            $table->string('package')->nullable();
            $table->string('delivery_time')->nullable();
            $table->string('skills')->nullable();
            $table->string('certification')->nullable();
            $table->string('jobs_completed')->nullable();
            $table->string('education')->nullable();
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

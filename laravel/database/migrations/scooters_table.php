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
        Schema::create('scooters', function (Blueprint $table) {
            $table->id();

            $table->string('brand')->nullable();

            $table->string('model')->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('fuel')->nullable();

            $table->unsignedSmallInteger('autonomy')->nullable();

            $table->unsignedSmallInteger('speed')->nullable();

            $table->boolean('foldable')->default(true);

            $table->unsignedSmallInteger('charging_time')->nullable();

            $table->string('transmission')->nullable();



            $table->index(['brand', 'model']);

            $table->index('transmission');


            $table->string('more_details')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scooters');
    }
};

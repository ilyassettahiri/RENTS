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
        Schema::create('caravans', function (Blueprint $table) {
            $table->id();



            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->string('transmission')->nullable();
            $table->string('fuel')->nullable();
            $table->string('kitchen_equipment')->nullable();

            $table->unsignedSmallInteger('seats')->nullable();
            $table->unsignedSmallInteger('beds')->nullable();
            $table->unsignedTinyInteger('minimum_age')->nullable();

            $table->string('accessories')->nullable();
            $table->string('furniture')->nullable();



            $table->string('more_details')->nullable();

            $table->index(['brand', 'model']);



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('caravans');
    }
};

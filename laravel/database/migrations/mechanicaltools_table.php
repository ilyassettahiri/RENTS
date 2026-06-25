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
        Schema::create('mechanicaltools', function (Blueprint $table) {
            $table->id();


            $table->string('tool_type')->nullable();
            $table->string('brand_name')->nullable();
            $table->string('model')->nullable();
            $table->string('condition')->nullable();
            $table->string('power_source')->nullable();
            $table->string('voltage')->nullable();
            $table->string('battery_life')->nullable();
            $table->string('blade_diameter')->nullable();
            $table->string('cutting_capacity')->nullable();
            $table->string('material')->nullable();
            $table->string('style')->nullable();
            $table->string('dimensions')->nullable();
            $table->string('cutting_width')->nullable();
            $table->string('carburetor_type')->nullable();
            $table->string('more_details')->nullable();



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mechanicaltools');
    }
};

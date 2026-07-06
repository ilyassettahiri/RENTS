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
        Schema::create('motos', function (Blueprint $table) {
            $table->id();



            $table->string('brand')->nullable();
            $table->string('model')->nullable();

            $table->unsignedSmallInteger('year')->nullable();

            $table->string('type')->nullable();

            $table->string('transmission')->nullable();
            $table->string('autonomy')->nullable();

            $table->string('fuel')->nullable();
            $table->unsignedSmallInteger('speed')->nullable();



            $table->string('clothing')->nullable();

            $table->unsignedSmallInteger('engine')->nullable()->index();

            $table->string('insurance')->nullable();











            $table->index(['brand', 'model']);
            $table->index('type');
            $table->index('transmission');


            $table->boolean('includes_top_box')->default(true)->index();
            $table->boolean('has_surf_rack')->default(true)->index();
            $table->boolean('requires_motorcycle_license')->default(false)->index();


            $table->string('more_details')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('motos');
    }
};

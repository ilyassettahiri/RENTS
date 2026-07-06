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
        Schema::create('velos', function (Blueprint $table) {
            $table->id();



            $table->string('brand')->nullable();

            $table->string('type')->nullable();



            $table->string('propulsion')->nullable();


            $table->unsignedSmallInteger('autonomy')->nullable();
            $table->unsignedSmallInteger('battery_capacity')->nullable();

            $table->string('seatpost')->nullable();


            $table->string('storage')->nullable();

            $table->string('fork')->nullable();

            $table->string('gear')->nullable();

            $table->string('more_details')->nullable();

            $table->index('brand');
            $table->index(['propulsion', 'type']);



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('velos');
    }
};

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
        Schema::create('surves', function (Blueprint $table) {
            $table->id();



            $table->string('brand')->nullable();
            $table->string('type')->nullable();
            $table->string('board_type')->nullable();
            $table->string('board_size')->nullable();

            $table->string('volume')->nullable();
            $table->string('fin_system')->nullable();

            $table->string('wetsuit')->nullable();

            $table->string('accessories')->nullable();


            $table->string('condition')->nullable();

            $table->string('includes')->nullable();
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
        Schema::dropIfExists('surves');
    }
};

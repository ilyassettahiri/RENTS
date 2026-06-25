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
        Schema::create('tours', function (Blueprint $table) {
            $table->id();




            $table->string('daya')->nullable();
            $table->string('dayb')->nullable();
            $table->string('dayc')->nullable();
            $table->string('dayd')->nullable();
            $table->string('daye')->nullable();
            $table->string('dayf')->nullable();
            $table->string('dayg')->nullable();
            $table->string('daydesca')->nullable();
            $table->string('daydescb')->nullable();
            $table->string('daydescc')->nullable();
            $table->string('daydescd')->nullable();
            $table->string('daydesce')->nullable();
            $table->string('daydescf')->nullable();
            $table->string('daydescg')->nullable();





            $table->string('type')->nullable();
            $table->string('bring')->nullable();
            $table->string('duration')->nullable();
            $table->string('language')->nullable();
            $table->string('cancellation')->nullable();
            $table->string('max_persons')->nullable();

            $table->string('not_included')->nullable();


            $table->string('pickup')->nullable();
            $table->string('more_details')->nullable();






            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tours');
    }
};

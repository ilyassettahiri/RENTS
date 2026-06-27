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
        Schema::create('excursions', function (Blueprint $table) {
            $table->id();






            $table->string('detaila')->nullable();
            $table->string('detailb')->nullable();
            $table->string('detailc')->nullable();
            $table->string('detaild')->nullable();
            $table->string('detaile')->nullable();
            $table->string('detailf')->nullable();
            $table->string('detailg')->nullable();
            $table->string('answerdetaila')->nullable();
            $table->string('answerdetailb')->nullable();
            $table->string('answerdetailc')->nullable();
            $table->string('answerdetaild')->nullable();
            $table->string('answerdetaile')->nullable();
            $table->string('answerdetailf')->nullable();
            $table->string('answerdetailg')->nullable();



            $table->string('type')->nullable();
            $table->string('equipment')->nullable();
            $table->string('insurance')->nullable();
            $table->string('age_requirement')->nullable();
            $table->string('duration')->nullable();
            $table->string('pickup')->nullable();
            $table->string('includes')->nullable();

            $table->string('not_included')->nullable();


            $table->string('accessibility')->nullable();
            $table->string('language')->nullable();
            $table->string('cancellation')->nullable();
            $table->string('max_persons')->nullable();
            $table->string('more_details')->nullable();





            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('excursions');
    }
};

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




            $table->string('detaila')->nullable();
            $table->string('detailb')->nullable();
            $table->string('detailc')->nullable();
            $table->string('detaild')->nullable();
            $table->string('detaile')->nullable();
            $table->string('detailf')->nullable();
            $table->string('detailg')->nullable();
            $table->text('answerdetaila')->nullable();
            $table->text('answerdetailb')->nullable();
            $table->text('answerdetailc')->nullable();
            $table->text('answerdetaild')->nullable();
            $table->text('answerdetaile')->nullable();
            $table->text('answerdetailf')->nullable();
            $table->text('answerdetailg')->nullable();




            $table->string('type')->nullable();

            $table->string('duration')->nullable();

            $table->string('pickup')->nullable();

            $table->unsignedSmallInteger('max_persons')->nullable();
            $table->string('includes')->nullable();

            $table->string('not_included')->nullable();



            $table->string('bring')->nullable();
            $table->string('accessibility')->nullable();

            $table->string('language')->nullable();



            $table->string('cancellation')->nullable();

            $table->string('insurance')->nullable();


            $table->string('more_details')->nullable();


           $table->index(['type', 'max_persons']);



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

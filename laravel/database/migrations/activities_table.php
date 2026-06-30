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
        Schema::create('activities', function (Blueprint $table) {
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
            $table->string('photo_video')->nullable();
            $table->string('meals_drinks')->nullable();
            $table->string('language')->nullable();
            $table->string('cancellation')->nullable();
            $table->string('weight_allowed')->nullable();
            $table->string('safety_equipment')->nullable();
            $table->string('monitor')->nullable();
            $table->string('more_details')->nullable();


            $table->index('type');

            $table->boolean('has_meals')->default(false)->index();
            $table->boolean('has_guide_or_monitor')->default(false)->index();
            $table->boolean('has_insurance')->default(false)->index();



            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};

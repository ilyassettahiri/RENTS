<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('photographies', function (Blueprint $table) {
            $table->text('answerdetaila')->nullable()->change();
            $table->text('answerdetailb')->nullable()->change();
            $table->text('answerdetailc')->nullable()->change();
            $table->text('bag')->nullable()->change();
            $table->text('softbox')->nullable()->change();
            $table->text('burst_shooting')->nullable()->change();
            $table->text('flashes')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('photographies', function (Blueprint $table) {
            $table->string('answerdetaila')->nullable()->change();
            $table->string('answerdetailb')->nullable()->change();
            $table->string('answerdetailc')->nullable()->change();
            $table->string('bag')->nullable()->change();
            $table->string('softbox')->nullable()->change();
            $table->string('burst_shooting')->nullable()->change();
            $table->string('flashes')->nullable()->change();
        });
    }
};

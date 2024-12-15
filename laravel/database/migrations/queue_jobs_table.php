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
        Schema::create('queue_jobs', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('queue')->index();
            $table->longText('payload');
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->unsignedBigInteger('reserved_at')->nullable(); // Use unsignedBigInteger for UNIX timestamps
            $table->unsignedBigInteger('available_at'); // Use unsignedBigInteger for UNIX timestamps
            $table->unsignedBigInteger('created_at'); // Use unsignedBigInteger for UNIX timestamps

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('queue_jobs');
    }
};

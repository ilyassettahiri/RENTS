<?php

// Partner terms acceptance (launch, week 3): which account accepted which version of the partner
// terms, when and from which IP. New table only; nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('terms_acceptances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedBigInteger('onlinestore_id')->nullable();
            $table->string('document', 30)->default('partner_terms');
            $table->string('version', 20);
            $table->string('ip', 45)->nullable();
            $table->timestamp('accepted_at')->useCurrent();

            $table->unique(['user_id', 'document', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('terms_acceptances');
    }
};

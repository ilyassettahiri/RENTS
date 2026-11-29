<?php

// Payment receipts (launch, week 2): a company tells rents.ma it paid its subscription and sends
// the receipt of its bank transfer; the team confirms it in one click (which records the payment
// and extends the paid month) or refuses it with a reason. Receipt files are private. New table
// only; nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_receipts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('onlinestore_id')->constrained('onlinestores')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->unsignedTinyInteger('months')->default(1);
            $table->string('method', 20);                        // bank_transfer | cash
            $table->string('reference', 100)->nullable();        // transfer reference given by the company
            $table->date('paid_on')->nullable();
            $table->string('path', 255)->nullable();             // private receipt file
            $table->string('original_name', 191)->nullable();
            $table->string('mime', 100)->nullable();
            $table->unsignedInteger('size')->nullable();
            $table->string('status', 20)->default('pending');    // pending | confirmed | rejected
            $table->text('rejection_reason')->nullable();
            $table->unsignedBigInteger('payment_id')->nullable(); // the payment recorded on confirmation
            $table->unsignedBigInteger('submitted_by')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index(['onlinestore_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_receipts');
    }
};

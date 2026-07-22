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
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            // Payer & Recipient Ownership
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();           // Customer making payment
            $table->foreignId('seller_id')->nullable()->constrained('users')->cascadeOnDelete(); // Agency/Vendor receiving funds
            $table->foreignId('onlinestore_id')->nullable()->constrained('onlinestores')->nullOnDelete();

            // Transaction Details & Identifiers
            $table->string('transaction_id')->unique()->nullable()->index(); // Gateway ID (e.g., CMI / Stripe charge ID)
            $table->string('payment_method')->default('cmi')->nullable();    // 'cmi', 'credit_card', 'bank_transfer', 'cash'
            $table->string('name')->nullable();  // Payer name recorded on card/receipt
            $table->string('email')->nullable(); // Receipt email

            // Financial Breakdown
            $table->decimal('amount', 10, 2);                      // Total amount charged
            $table->decimal('fee_amount', 10, 2)->default(0.00);   // Platform commission fee retained
            $table->decimal('net_amount', 10, 2)->nullable();       // Amount due to seller (amount - fee_amount)
            $table->string('currency')->default('MAD')->nullable();

            // Financial Transaction Status
            $table->enum('status', [
                'pending',
                'processing',
                'succeeded',
                'failed',
                'canceled',
                'refunded',
                'partially_refunded',
                'disputed',
                'expired'
            ])->default('pending')->index();

            // Financial Governance & Admin Audit
            $table->enum('admin_status', [
                'pending_review',
                'approved',
                'rejected',
                'on_hold',
                'payout_ready',
                'paid_out'
            ])->default('pending_review')->index();

            // Purpose / Origin Reference (e.g. reservation, subscription, boost)
            $table->nullableMorphs('payable'); // Links payment to Reservation, Subscription, or Listing Boost

            $table->timestamps();

            // Fast Performance Indexes for Admin Finance Dashboard
            $table->index(['seller_id', 'status']);
            $table->index(['created_at', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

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
        Schema::create('invoices', function (Blueprint $table) {
            $table->id();

            // Unique Invoice Identifier (e.g., INV-2026-00001) for financial records
            $table->string('invoice_number')->unique()->nullable();
            $table->string('name')->nullable(); // Friendly title like "Invoice for Reservation #..."

            // FIXED: Standard financial lifecycle states instead of basket or checkout terms
            $table->enum('status', ['unpaid', 'paid', 'partially_paid', 'refunded', 'overdue', 'void', 'draft'])->default('unpaid')->index();
            $table->enum('admin_status', ['pending', 'approved', 'rejected'])->default('pending')->index();

            // Financial Metrics Snapshot
            $table->decimal('subtotal', 10, 2)->default(0.00);
            $table->decimal('tax_amount', 10, 2)->default(0.00);
            $table->decimal('total', 10, 2)->default(0.00);
            $table->string('currency')->default('DH');

            // Relations & Multi-Vendor Tenant Security
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete(); // The renter account receiving the bill

            // FIXED: Added vendor_id so agencies can isolate, pull, and export their accounting data cleanly
            $table->foreignId('vendor_id')->constrained('users')->cascadeOnDelete();

            // FIXED: Added reservation_id to trace every legal invoice back to its parent rental transaction event
            $table->foreignId('reservation_id')->constrained('reservations')->cascadeOnDelete();


            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};

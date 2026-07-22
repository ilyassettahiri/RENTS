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

            // Official Invoice Numbering & Document Tracking
            $table->string('invoice_number')->unique()->index(); // e.g., 'INV-2026-00001'
            $table->string('name')->nullable();                  // e.g., 'Invoice for Booking #RES-8941'
            $table->string('pdf_path')->nullable();              // Path to stored PDF invoice document

            // Transaction & Reservation Parent Reference
            $table->foreignId('reservation_id')->constrained('reservations')->cascadeOnDelete();

            // Multi-Vendor Account Roles
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();   // Renter / Buyer
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete(); // Rental Agency / Seller

            // Corporate & Tax Identification (B2B Moroccan Compliance)
            $table->string('company_name')->nullable();
            $table->string('ice_number', 15)->nullable(); // ICE number for Moroccan business invoicing
            $table->string('tax_id')->nullable();         // IF / Tax Identification Number
            $table->text('billing_address')->nullable();

            // Financial Totals & Breakdown
            $table->decimal('subtotal', 10, 2)->default(0.00);
            $table->decimal('tax_amount', 10, 2)->default(0.00);
            $table->decimal('discount_amount', 10, 2)->default(0.00);
            $table->decimal('total', 10, 2)->default(0.00);
            $table->string('currency', 3)->default('MAD');

            // Accounting Dates
            $table->date('issue_date')->useCurrent();
            $table->date('due_date')->nullable();
            $table->timestamp('paid_at')->nullable();

            // Legal Financial Operational Status
            $table->enum('status', [
                'draft',          // Generated automatically prior to final checkout
                'issued',         // Formally issued to customer, awaiting full payment
                'partially_paid', // Partial deposit received
                'paid',           // Fully settled invoice
                'overdue',        // Payment date passed without settlement
                'void',           // Canceled/Invalidated invoice (retains audit trail)
                'refunded'        // Money returned to renter
            ])->default('issued')->index();

            // Super Admin Compliance Audit
            $table->enum('admin_status', [
                'pending',
                'approved',
                'flagged',
                'rejected'
            ])->default('approved')->index();

            $table->timestamps();

            // Composite Indexes for Agency Accounting & Tax Reporting Dashboards
            $table->index(['seller_id', 'status']);
            $table->index(['user_id', 'status']);
            $table->index(['issue_date', 'status']);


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

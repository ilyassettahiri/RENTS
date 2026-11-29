<?php

// Verified businesses only (launch, week 1). Two new tables; no existing table changes.
//  - store_business: one row per store with its legal identity (legal name, legal form, RC number,
//    manager) and when the application was submitted / verified. ICE, taxe professionnelle and the
//    manager's ID number stay in the existing onlinestores columns (legal_document, patente_number,
//    cin_passport).
//  - store_documents: the company's uploaded documents (RC extract, ICE certificate, taxe
//    professionnelle, manager's ID...). Files are private (never on the public CDN); only the
//    owner and super-admins can open them, through the API. Each document is approved or refused
//    by rents.ma with a reason.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('store_business', function (Blueprint $table) {
            $table->id();
            $table->foreignId('onlinestore_id')->unique()->constrained('onlinestores')->cascadeOnDelete();
            $table->string('legal_name', 191)->nullable();
            $table->string('legal_form', 30)->nullable();       // SARL, SARL_AU, SA, SNC, SCS, BRANCH
            $table->string('rc_number', 50)->nullable();        // registre de commerce
            $table->string('rc_city', 80)->nullable();          // tribunal of the RC
            $table->string('manager_name', 191)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamps();
        });

        Schema::create('store_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('onlinestore_id')->constrained('onlinestores')->cascadeOnDelete();
            $table->string('type', 40);                         // rc, ice, tp, manager_id, transport_authorization, insurance
            $table->string('path', 255);                        // private object on the documents disk
            $table->string('original_name', 191)->nullable();
            $table->string('mime', 100)->nullable();
            $table->unsignedInteger('size')->nullable();
            $table->string('status', 20)->default('pending');   // pending | approved | rejected
            $table->text('rejection_reason')->nullable();
            $table->unsignedBigInteger('uploaded_by')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['onlinestore_id', 'type']);
            $table->index(['status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('store_documents');
        Schema::dropIfExists('store_business');
    }
};

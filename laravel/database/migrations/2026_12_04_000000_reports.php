<?php

// Reports (launch, week 4): a traveller reports a problem with a company or a listing (not as
// described, company didn't show up, different price asked, safety, suspected scam). The rents.ma
// team sees them in admin.rents.ma > Reports and marks them resolved. New table only; nothing
// else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('onlinestore_id')->nullable();   // company reported (from the listing when one is given)
            $table->unsignedBigInteger('listing_id')->nullable();
            $table->unsignedBigInteger('reservation_id')->nullable();   // the reporter's latest booking with this company, if any
            $table->unsignedBigInteger('reporter_id')->nullable();      // signed-in account, or null for a guest
            $table->string('name', 120)->nullable();
            $table->string('email', 191);
            $table->string('reason', 30);                               // see App\Models\Report::REASONS
            $table->text('message');
            $table->string('source', 20)->nullable();                   // listing | store | chat
            $table->string('lang', 5)->nullable();
            $table->string('status', 20)->default('open');              // open | resolved
            $table->text('admin_note')->nullable();
            $table->unsignedBigInteger('resolved_by')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index(['onlinestore_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};

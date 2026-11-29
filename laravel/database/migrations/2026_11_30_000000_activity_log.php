<?php

// Activity history for the admin dashboard (admin.rents.ma > Activity): who did what on rents.ma
// and when. Written automatically (sign-ins, sign-ups, listings, bookings, stores, reviews,
// payments, admin decisions). No passwords, ID numbers or message text are stored. Entries older
// than 12 months are deleted every day (activity:prune). New table only; nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activity_log', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();          // who did it (null: system / guest)
            $table->string('actor_role', 20)->nullable();              // super-admin | seller | customer | system
            $table->string('action', 60);                             // e.g. listing.updated, booking.status_changed
            $table->string('subject_type', 40)->nullable();           // listing | booking | store | review | payment | user | article | settings
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->unsignedBigInteger('store_id')->nullable();       // company concerned, for its page
            $table->unsignedBigInteger('target_user_id')->nullable(); // account concerned (customer of a booking, suspended account...)
            $table->json('details')->nullable();                      // short facts: changed fields, old -> new status, amount
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['created_at']);
            $table->index(['user_id', 'created_at']);
            $table->index(['store_id', 'created_at']);
            $table->index(['target_user_id', 'created_at']);
            $table->index(['action', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_log');
    }
};

<?php

// Phase 2 - bookings linked to their store, and indexes for when more companies join.
// On production (checked 2026-11-24) no existing row changes: all 77 bookings already point to an
// existing store. Step 1 only touches bookings whose store no longer exists (local copies).

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. A booking whose store was deleted (or that got 0) keeps no store, instead of an ID
        //    pointing at nothing. Needed before the database link in step 2 can be added.
        DB::table('reservations')
            ->whereNotNull('onlinestore_id')
            ->where(fn ($q) => $q->where('onlinestore_id', 0)
                ->orWhereNotIn('onlinestore_id', DB::table('onlinestores')->select('id')))
            ->update(['onlinestore_id' => null]);

        Schema::table('reservations', function (Blueprint $table) {
            // 2. Booking -> store link: deleting a store empties the field on its bookings (they
            //    are linked again when the seller creates a new store).
            $table->index('onlinestore_id', 'reservations_onlinestore_id_index');
            $table->foreign('onlinestore_id', 'reservations_onlinestore_id_foreign')
                ->references('id')->on('onlinestores')->nullOnDelete();

            // 3. Availability check at checkout: bookings of one listing by start date.
            $table->index(['listing_id', 'reservationstart'], 'reservations_listing_start_index');
        });

        // 4. Category pages: listings by category, city and status.
        Schema::table('listings', function (Blueprint $table) {
            $table->index(['category', 'city', 'status'], 'listings_category_city_status_index');
        });
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            $table->dropIndex('listings_category_city_status_index');
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropIndex('reservations_listing_start_index');
            $table->dropForeign('reservations_onlinestore_id_foreign');
            $table->dropIndex('reservations_onlinestore_id_index');
        });
        // Step 1 is not undone: those IDs pointed to stores that no longer exist.
    }
};

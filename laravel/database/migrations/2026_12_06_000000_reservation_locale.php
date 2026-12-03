<?php

// Language the customer booked in on rents.ma ("fr" / "en"), 2026-12-06. Customer emails
// (confirmation, cancellation, pickup reminder, review request) guessed it from the nationality
// typed at checkout, so someone booking on rents.ma/fr who typed "Canadian" got English emails,
// and someone on rents.ma/en who typed "French" got French ones. Empty for existing bookings:
// they keep the nationality rule. One new nullable column; nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('reservations', 'locale')) {
            Schema::table('reservations', function (Blueprint $table) {
                $table->string('locale', 5)->nullable()->after('nationality');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('reservations', 'locale')) {
            Schema::table('reservations', function (Blueprint $table) {
                $table->dropColumn('locale');
            });
        }
    }
};

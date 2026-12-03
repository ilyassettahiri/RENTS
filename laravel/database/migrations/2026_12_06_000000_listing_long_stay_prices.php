<?php

// Weekly and monthly prices (2026-12-03): optional lower prices per day for long rentals, very
// common in Taghazout / Tamraght (surf scooters and cars rented by the week or the month). Before,
// a listing had one price per day: companies put their monthly rate as the price and explained the
// tiers in the description, so a 3-day booking was saved at the monthly rate and the company asked
// for more at pickup. Empty = same price whatever the length (as before). Two new nullable columns;
// nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            if (!Schema::hasColumn('listings', 'weekly_price')) {
                $table->decimal('weekly_price', 10, 2)->nullable()->after('price');   // per day, from 7 days
            }
            if (!Schema::hasColumn('listings', 'monthly_price')) {
                $table->decimal('monthly_price', 10, 2)->nullable()->after('weekly_price'); // per day, from 30 days
            }
        });
    }

    public function down(): void
    {
        Schema::table('listings', function (Blueprint $table) {
            foreach (['monthly_price', 'weekly_price'] as $column) {
                if (Schema::hasColumn('listings', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};

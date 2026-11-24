<?php

// Phase 3A - companies are approved before their listings appear on rents.ma.
// The approval and subscription columns already existed (admin_status, is_verified,
// subscription_status) but nothing read them. This adds the dates and the rejection reason, and
// approves the stores that exist today (the owner's own stores, IDs 1 and 2 on production,
// checked 2026-11-24): approved, verified and "free" (they never need a subscription).

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('onlinestores', function (Blueprint $table) {
            $table->timestamp('approved_at')->nullable()->after('admin_status');
            $table->text('rejection_reason')->nullable()->after('approved_at');
            // End of the free month, later of the paid month (phase 3B). Null for "free" stores.
            $table->timestamp('subscription_ends_at')->nullable()->after('subscription_status');
            $table->index('admin_status');
        });

        // The stores that exist now are the owner's: approved, verified, free.
        DB::table('onlinestores')->update([
            'admin_status' => 'approved',
            'is_verified' => true,
            'subscription_status' => 'free',
            'approved_at' => now(),
            'rejection_reason' => null,
        ]);
    }

    public function down(): void
    {
        // Before this migration every store had these values (checked on production and locally).
        DB::table('onlinestores')->update([
            'admin_status' => 'pending_review',
            'is_verified' => false,
            'subscription_status' => 'free',
        ]);

        Schema::table('onlinestores', function (Blueprint $table) {
            $table->dropIndex(['admin_status']);
            $table->dropColumn(['approved_at', 'rejection_reason', 'subscription_ends_at']);
        });
    }
};

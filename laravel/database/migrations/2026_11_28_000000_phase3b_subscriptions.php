<?php

// Phase 3B - monthly subscription (200 DH), recorded by hand by the super-admin.
//  1. Payments are kept when an account is deleted: the links to the account refuse instead of
//     erasing the payment history (they were "delete along with").
//  2. Which subscription email was last sent to a store, and for which end date, so the daily
//     check (subscriptions:check) never sends the same email twice. A payment moves the end date,
//     which starts the sequence again.
// No existing row changes (production had 0 payments, checked 2026-11-24).

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign('payments_user_id_foreign');
            $table->dropForeign('payments_seller_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->restrictOnDelete();
        });

        Schema::table('onlinestores', function (Blueprint $table) {
            $table->string('subscription_notice', 20)->nullable()->after('subscription_ends_at');
            $table->timestamp('subscription_notice_for')->nullable()->after('subscription_notice');
        });
    }

    public function down(): void
    {
        Schema::table('onlinestores', function (Blueprint $table) {
            $table->dropColumn(['subscription_notice', 'subscription_notice_for']);
        });

        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign('payments_user_id_foreign');
            $table->dropForeign('payments_seller_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }
};

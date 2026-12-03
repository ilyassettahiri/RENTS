<?php

// Email language chosen by the account (2026-12-03): "fr" or "en". Company emails were always
// French because seller sign-up records the nationality as Moroccan, so companies that use the
// seller portal in English got French emails. Set at seller sign-up and when the language is
// switched in the portal. Empty for existing accounts: they keep the old rule (French for sellers).
// One new nullable column; nothing else changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'locale')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('locale', 5)->nullable()->after('nationality');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('users', 'locale')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('locale');
            });
        }
    }
};

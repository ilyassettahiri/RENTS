<?php

// rents.ma settings edited from the admin dashboard (admin.rents.ma > Settings): subscription price,
// free month, grace days and how to pay. One row per setting. An empty table changes nothing: the
// values in config/subscription.php are used until a setting is saved. No existing table changes.

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('platform_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 64)->unique();
            $table->text('value');                                   // JSON-encoded
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');
    }
};

<?php

// Phase 1 - data protection.
// Every step only adds a column or changes a rule: no row is deleted or modified, except the two
// seller permissions removed in step 5 (restored by down()).

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Deleting a listing hides it instead of erasing it (and its bookings and reviews).
        Schema::table('listings', function (Blueprint $table) {
            $table->softDeletes()->index();
        });

        // 2. Deleting a customer from a store's list hides it instead of erasing their bookings.
        Schema::table('customers', function (Blueprint $table) {
            $table->softDeletes()->index();
        });

        // 3. Chat attachments: the column the code writes to never existed, so every message with a
        //    photo failed with a server error.
        Schema::table('messages', function (Blueprint $table) {
            $table->string('attachment_url')->nullable()->after('body');
        });

        // 4. Safety net: deleting an account used to erase its bookings, reviews and customer
        //    records. Now the database refuses, so history can only be removed on purpose.
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign('reservations_user_id_foreign');
            $table->dropForeign('reservations_seller_id_foreign');
            $table->dropForeign('reservations_customer_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('customer_id')->references('id')->on('customers')->restrictOnDelete();
        });
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropForeign('reviews_user_id_foreign');
            $table->dropForeign('reviews_seller_id_foreign');
            $table->dropForeign('reviews_reservation_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('reservation_id')->references('id')->on('reservations')->restrictOnDelete();
        });
        Schema::table('customers', function (Blueprint $table) {
            $table->dropForeign('customers_user_id_foreign');
            $table->dropForeign('customers_seller_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->restrictOnDelete();
        });

        // 5. Stores can no longer delete bookings or reviews (they cancel / reject bookings;
        //    reviews can only be removed by an admin).
        $this->sellerPermissions('detach');
    }

    public function down(): void
    {
        $this->sellerPermissions('attach');

        Schema::table('customers', function (Blueprint $table) {
            $table->dropForeign('customers_user_id_foreign');
            $table->dropForeign('customers_seller_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->cascadeOnDelete();
        });
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropForeign('reviews_user_id_foreign');
            $table->dropForeign('reviews_seller_id_foreign');
            $table->dropForeign('reviews_reservation_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('reservation_id')->references('id')->on('reservations')->cascadeOnDelete();
        });
        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign('reservations_user_id_foreign');
            $table->dropForeign('reservations_seller_id_foreign');
            $table->dropForeign('reservations_customer_id_foreign');
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('seller_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('customer_id')->references('id')->on('customers')->cascadeOnDelete();
        });

        Schema::table('messages', function (Blueprint $table) {
            $table->dropColumn('attachment_url');
        });
        Schema::table('customers', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
        Schema::table('listings', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }

    private function sellerPermissions(string $action): void
    {
        $role = DB::table('roles')->where('name', 'seller')->value('id');
        $perms = DB::table('permissions')->whereIn('name', ['delete reservations', 'delete reviews'])->pluck('id');
        if (!$role || $perms->isEmpty()) {
            return;
        }
        if ($action === 'detach') {
            DB::table('role_has_permissions')->where('role_id', $role)->whereIn('permission_id', $perms)->delete();
        } else {
            foreach ($perms as $id) {
                DB::table('role_has_permissions')->insertOrIgnore(['role_id' => $role, 'permission_id' => $id]);
            }
        }
        app(\Spatie\Permission\PermissionRegistrar::class)->forgetCachedPermissions();
    }
};

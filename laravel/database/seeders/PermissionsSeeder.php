<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class PermissionsSeeder extends Seeder
{
    public function run()
    {
        // Disable foreign key checks to perform a clean truncation
        Schema::disableForeignKeyConstraints();
        DB::table('permissions')->truncate();
        DB::table('role_has_permissions')->truncate();
        DB::table('model_has_permissions')->truncate();
        DB::table('model_has_roles')->truncate();
        DB::table('roles')->truncate();
        Schema::enableForeignKeyConstraints();

        // Reset cached roles and permissions to clear memory states
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Core App System Components Array
        $modules = [
            'users', 'team', 'roles', 'permissions', 'categories', 'onlinestores',
            'reservations', 'listings', 'collections', 'customers', 'reviews',
            'discounts', 'tags', 'items', 'surfs', 'tours', 'excursions',
            'apartments', 'riads', 'villas', 'activities', 'services',
            'boats', 'caravans', 'cars', 'motos', 'scooters', 'taxiaeroports',
            'transportations', 'velos'
        ];

        // FIXED: Mass-generate CRUD Permissions explicitly bound to the 'api' guard name
        foreach ($modules as $module) {
            Permission::firstOrCreate(['name' => "view {$module}", 'guard_name' => 'api']);
            Permission::firstOrCreate(['name' => "create {$module}", 'guard_name' => 'api']);
            Permission::firstOrCreate(['name' => "edit {$module}", 'guard_name' => 'api']);
            Permission::firstOrCreate(['name' => "delete {$module}", 'guard_name' => 'api']);
        }

        // 1. SUPER ADMIN: Tied directly to the 'api' guard and instantly receives all permissions
        $superAdmin = Role::firstOrCreate(['name' => 'super-admin', 'guard_name' => 'api']);
        $superAdmin->givePermissionTo(Permission::where('guard_name', 'api')->get());

        // 2. SELLER ROLE: Can manage business assets but blocked from root system privileges
        // FIXED: Upgraded to firstOrCreate to prevent crash variations on re-run operations
        $seller = Role::firstOrCreate(['name' => 'seller', 'guard_name' => 'api']);

        // Define clean arrays of exactly what a rental shop or vendor handles
        $sellerContentModules = [
            'categories', 'listings', 'collections', 'onlinestores', 'reservations',
            'customers', 'reviews', 'discounts', 'tags', 'items', 'surfs', 'tours',
            'excursions', 'apartments', 'riads', 'villas', 'activities', 'services',
            'boats', 'caravans', 'cars', 'motos', 'scooters', 'taxiaeroports',
            'transportations', 'velos'
        ];

        foreach ($sellerContentModules as $mod) {
            $seller->givePermissionTo([
                "view {$mod}",
                "create {$mod}",
                "edit {$mod}",
                "delete {$mod}"
            ]);
        }
        // Protect security integrity: Seller explicitly cannot access 'users', 'roles', 'permissions', or 'team' parameters

        // 3. CUSTOMER ROLE: The frontend renter exploring items and booking slots
        // FIXED: Bound to the api guard configuration cleanly
        $customer = Role::firstOrCreate(['name' => 'customer', 'guard_name' => 'api']);

        // Customers read categories, items, listings, etc.
        foreach ($sellerContentModules as $mod) {
            $customer->givePermissionTo("view {$mod}");
        }

        // Give explicit operational capabilities to interact seamlessly on rents.ma
        $customer->givePermissionTo([
            'create reservations', // Allows placing rental orders
            'edit reservations',   // Allows modifying/canceling active reservations
            'create reviews',      // Allows adding feedback for vendor vehicles/properties
        ]);
    }
}

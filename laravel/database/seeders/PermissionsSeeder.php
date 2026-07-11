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
        Schema::disableForeignKeyConstraints();
        DB::table('permissions')->truncate();
        DB::table('role_has_permissions')->truncate();
        DB::table('model_has_permissions')->truncate();
        DB::table('model_has_roles')->truncate();
        DB::table('roles')->truncate();
        Schema::enableForeignKeyConstraints();

        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Core App Core System Components Array
        $modules = [
            'users', 'team', 'roles', 'permissions', 'categories', 'onlinestores',
            'reservations', 'listings', 'collections', 'customers', 'reviews',
            'discounts', 'tags', 'items', 'surfs', 'tours', 'excursions',
            'apartments', 'riads', 'villas', 'activities', 'services',
            'boats', 'caravans', 'cars', 'motos', 'scooters', 'taxiaeroports',
            'transportations', 'velos'
        ];

        // Mass-generate CRUD Permissions dynamically
        foreach ($modules as $module) {
            Permission::create(['name' => "view {$module}"]);
            Permission::create(['name' => "create {$module}"]);
            Permission::create(['name' => "edit {$module}"]);
            Permission::create(['name' => "delete {$module}"]);
        }

        // 1. SUPER ADMIN: Instantly gets access to every single permission
        $superAdmin = Role::firstOrCreate(['name' => 'super-admin']);
        $superAdmin->givePermissionTo(Permission::all());

        // 2. SELLER ROLE: Can view/create/edit items they own, but CANNOT change systemic system logic
        $seller = Role::create(['name' => 'seller']);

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

        // 3. CUSTOMER ROLE: The frontend renter who explores and checks out items
        $customer = Role::create(['name' => 'customer']);

        // Customers read categories, items, listings and create bookings/reviews
        foreach ($sellerContentModules as $mod) {
            $customer->givePermissionTo("view {$mod}");
        }

        // Give explicit operational actions needed to interact on rents.ma
        $customer->givePermissionTo([
            'create reservations', // Critical: Allows them to place rental orders
            'edit reservations',   // To cancel/modify their bookings
            'create reviews',      // To leave feedback on scooter/surf rentals
        ]);
    }
}

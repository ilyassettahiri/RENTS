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
    /**
     * Run the database seeds.
     *
     * @return void
     */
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

        // User permissions
        Permission::create(['name' => 'view users']);
        Permission::create(['name' => 'create users']);
        Permission::create(['name' => 'edit users']);
        Permission::create(['name' => 'delete users']);

        Permission::create(['name' => 'view team']);
        Permission::create(['name' => 'create team']);
        Permission::create(['name' => 'edit team']);
        Permission::create(['name' => 'delete team']);

        // Role permissions
        Permission::create(['name' => 'view roles']);
        Permission::create(['name' => 'create roles']);
        Permission::create(['name' => 'edit roles']);
        Permission::create(['name' => 'delete roles']);

        // Permissions permissions
        Permission::create(['name' => 'view permissions']);
        Permission::create(['name' => 'create permissions']);

        Permission::create(['name' => 'edit permissions']);

        Permission::create(['name' => 'delete permissions']);


        // Category permissions
        Permission::create(['name' => 'view categories']);
        Permission::create(['name' => 'create categories']);
        Permission::create(['name' => 'edit categories']);
        Permission::create(['name' => 'delete categories']);


        Permission::create(['name' => 'view onlinestores']);
        Permission::create(['name' => 'create onlinestores']);
        Permission::create(['name' => 'edit onlinestores']);
        Permission::create(['name' => 'delete onlinestores']);

        // Reservation permissions
        Permission::create(['name' => 'view reservations']);
        Permission::create(['name' => 'create reservations']);
        Permission::create(['name' => 'edit reservations']);
        Permission::create(['name' => 'delete reservations']);

         // listing permissions
         Permission::create(['name' => 'view listings']);
         Permission::create(['name' => 'create listings']);
         Permission::create(['name' => 'edit listings']);
         Permission::create(['name' => 'delete listings']);

        // Collection permissions
        Permission::create(['name' => 'view collections']);
        Permission::create(['name' => 'create collections']);
        Permission::create(['name' => 'edit collections']);
        Permission::create(['name' => 'delete collections']);

        // Customer permissions
        Permission::create(['name' => 'view customers']);
        Permission::create(['name' => 'create customers']);
        Permission::create(['name' => 'edit customers']);
        Permission::create(['name' => 'delete customers']);


                // Review permissions
        Permission::create(['name' => 'view reviews']);
        Permission::create(['name' => 'create reviews']);
        Permission::create(['name' => 'edit reviews']);
        Permission::create(['name' => 'delete reviews']);

        // Discount permissions
        Permission::create(['name' => 'view discounts']);
        Permission::create(['name' => 'create discounts']);
        Permission::create(['name' => 'edit discounts']);
        Permission::create(['name' => 'delete discounts']);

        // Tag permissions
        Permission::create(['name' => 'view tags']);
        Permission::create(['name' => 'create tags']);
        Permission::create(['name' => 'edit tags']);
        Permission::create(['name' => 'delete tags']);

        // Item permissions
        Permission::create(['name' => 'view items']);
        Permission::create(['name' => 'create items']);
        Permission::create(['name' => 'edit items']);
        Permission::create(['name' => 'delete items']);





        // Surfs permissions
        Permission::create(['name' => 'view surfs']);
        Permission::create(['name' => 'create surfs']);
        Permission::create(['name' => 'edit surfs']);
        Permission::create(['name' => 'delete surfs']);




        // Cameras permissions
        Permission::create(['name' => 'view cameras']);
        Permission::create(['name' => 'create cameras']);
        Permission::create(['name' => 'edit cameras']);
        Permission::create(['name' => 'delete cameras']);


        // Cameras permissions
        Permission::create(['name' => 'view tours']);
        Permission::create(['name' => 'create tours']);
        Permission::create(['name' => 'edit tours']);
        Permission::create(['name' => 'delete tours']);


        Permission::create(['name' => 'view excursions']);
        Permission::create(['name' => 'create excursions']);
        Permission::create(['name' => 'edit excursions']);
        Permission::create(['name' => 'delete excursions']);



        Permission::create(['name' => 'view apartments']);
        Permission::create(['name' => 'create apartments']);
        Permission::create(['name' => 'edit apartments']);
        Permission::create(['name' => 'delete apartments']);



        // Riads permissions
        Permission::create(['name' => 'view riads']);
        Permission::create(['name' => 'create riads']);
        Permission::create(['name' => 'edit riads']);
        Permission::create(['name' => 'delete riads']);



        // Villas permissions
        Permission::create(['name' => 'view villas']);
        Permission::create(['name' => 'create villas']);
        Permission::create(['name' => 'edit villas']);
        Permission::create(['name' => 'delete villas']);


        // Activities permissions
        Permission::create(['name' => 'view activities']);
        Permission::create(['name' => 'create activities']);
        Permission::create(['name' => 'edit activities']);
        Permission::create(['name' => 'delete activities']);








        // Electricaltools permissions
        Permission::create(['name' => 'view electricaltools']);
        Permission::create(['name' => 'create electricaltools']);
        Permission::create(['name' => 'edit electricaltools']);
        Permission::create(['name' => 'delete electricaltools']);



        // Mechanicaltools permissions
        Permission::create(['name' => 'view mechanicaltools']);
        Permission::create(['name' => 'create mechanicaltools']);
        Permission::create(['name' => 'edit mechanicaltools']);
        Permission::create(['name' => 'delete mechanicaltools']);





        // Services permissions
        Permission::create(['name' => 'view services']);
        Permission::create(['name' => 'create services']);
        Permission::create(['name' => 'edit services']);
        Permission::create(['name' => 'delete services']);



        // Boats permissions
        Permission::create(['name' => 'view boats']);
        Permission::create(['name' => 'create boats']);
        Permission::create(['name' => 'edit boats']);
        Permission::create(['name' => 'delete boats']);



        // Caravans permissions
        Permission::create(['name' => 'view caravans']);
        Permission::create(['name' => 'create caravans']);
        Permission::create(['name' => 'edit caravans']);
        Permission::create(['name' => 'delete caravans']);

        // Cars permissions
        Permission::create(['name' => 'view cars']);
        Permission::create(['name' => 'create cars']);
        Permission::create(['name' => 'edit cars']);
        Permission::create(['name' => 'delete cars']);



        // Motos permissions
        Permission::create(['name' => 'view motos']);
        Permission::create(['name' => 'create motos']);
        Permission::create(['name' => 'edit motos']);
        Permission::create(['name' => 'delete motos']);

        // Scooters permissions
        Permission::create(['name' => 'view scooters']);
        Permission::create(['name' => 'create scooters']);
        Permission::create(['name' => 'edit scooters']);
        Permission::create(['name' => 'delete scooters']);

        // Taxiaeroports permissions
        Permission::create(['name' => 'view taxiaeroports']);
        Permission::create(['name' => 'create taxiaeroports']);
        Permission::create(['name' => 'edit taxiaeroports']);
        Permission::create(['name' => 'delete taxiaeroports']);

        // Transportations permissions
        Permission::create(['name' => 'view transportations']);
        Permission::create(['name' => 'create transportations']);
        Permission::create(['name' => 'edit transportations']);
        Permission::create(['name' => 'delete transportations']);

        // Velos permissions
        Permission::create(['name' => 'view velos']);
        Permission::create(['name' => 'create velos']);
        Permission::create(['name' => 'edit velos']);
        Permission::create(['name' => 'delete velos']);



        /** @var \Spatie\Permission\Models\Role $role */
        $role = Role::firstOrCreate(['name' => 'super-admin']);
        $role->givePermissionTo(Permission::all());


        /** @var \Spatie\Permission\Models\Role $role */
        $role = Role::create(['name' => 'admin']);
        $role->givePermissionTo([


            'view roles',
            'view permissions',

            'view team',
            'create team',
            'edit team',
            'delete team',

            'view categories',
            'create categories',
            'edit categories',
            'delete categories',

            'view listings',
            'create listings',
            'edit listings',
            'delete listings',


            'view collections',
            'create collections',
            'edit collections',
            'delete collections',


            'view onlinestores',
            'create onlinestores',
            'edit onlinestores',
            'delete onlinestores',

            'view reservations',
            'create reservations',
            'edit reservations',
            'delete reservations',

            'view customers',
            'create customers',
            'edit customers',
            'delete customers',


            'view reviews',
            'create reviews',
            'edit reviews',
            'delete reviews',


            'view discounts',
            'create discounts',
            'edit discounts',
            'delete discounts',

            'view tags',
            'create tags',
            'edit tags',
            'delete tags',

            'view items',
            'create items',
            'edit items',
            'delete items',
































            'view surfs',
            'create surfs',
            'edit surfs',
            'delete surfs',














            'view cameras',
            'create cameras',
            'edit cameras',
            'delete cameras',





            'view tours',
            'create tours',
            'edit tours',
            'delete tours',






            'view excursions',
            'create excursions',
            'edit excursions',
            'delete excursions',





































































            'view apartments',
            'create apartments',
            'edit apartments',
            'delete apartments',
















            'view riads',
            'create riads',
            'edit riads',
            'delete riads',






            'view villas',
            'create villas',
            'edit villas',
            'delete villas',




            'view activities',
            'create activities',
            'edit activities',
            'delete activities',























            'view electricaltools',
            'create electricaltools',
            'edit electricaltools',
            'delete electricaltools',






            'view mechanicaltools',
            'create mechanicaltools',
            'edit mechanicaltools',
            'delete mechanicaltools',












            'view services',
            'create services',
            'edit services',
            'delete services',



            'view boats',
            'create boats',
            'edit boats',
            'delete boats',






            'view caravans',
            'create caravans',
            'edit caravans',
            'delete caravans',

            'view cars',
            'create cars',
            'edit cars',
            'delete cars',






            'view motos',
            'create motos',
            'edit motos',
            'delete motos',

            'view scooters',
            'create scooters',
            'edit scooters',
            'delete scooters',

            'view taxiaeroports',
            'create taxiaeroports',
            'edit taxiaeroports',
            'delete taxiaeroports',

            'view transportations',
            'create transportations',
            'edit transportations',
            'delete transportations',

            'view velos',
            'create velos',
            'edit velos',
            'delete velos',












        ]);


        $role = Role::create(['name' => 'seller']);
        $role->givePermissionTo([


            'view roles',
            'view permissions',

            'view team',
            'create team',
            'edit team',
            'delete team',

            'view categories',
            'create categories',
            'edit categories',
            'delete categories',

            'view listings',
            'create listings',
            'edit listings',
            'delete listings',


            'view collections',
            'create collections',
            'edit collections',
            'delete collections',


            'view onlinestores',
            'create onlinestores',
            'edit onlinestores',
            'delete onlinestores',

            'view reservations',
            'create reservations',
            'edit reservations',
            'delete reservations',

            'view customers',
            'create customers',
            'edit customers',
            'delete customers',


            'view reviews',
            'create reviews',
            'edit reviews',
            'delete reviews',


            'view discounts',
            'create discounts',
            'edit discounts',
            'delete discounts',

            'view tags',
            'create tags',
            'edit tags',
            'delete tags',

            'view items',
            'create items',
            'edit items',
            'delete items',
































            'view surfs',
            'create surfs',
            'edit surfs',
            'delete surfs',














            'view cameras',
            'create cameras',
            'edit cameras',
            'delete cameras',




            'view tours',
            'create tours',
            'edit tours',
            'delete tours',






            'view excursions',
            'create excursions',
            'edit excursions',
            'delete excursions',

















































































            'view apartments',
            'create apartments',
            'edit apartments',
            'delete apartments',
















            'view riads',
            'create riads',
            'edit riads',
            'delete riads',






            'view villas',
            'create villas',
            'edit villas',
            'delete villas',




            'view activities',
            'create activities',
            'edit activities',
            'delete activities',























            'view electricaltools',
            'create electricaltools',
            'edit electricaltools',
            'delete electricaltools',






            'view mechanicaltools',
            'create mechanicaltools',
            'edit mechanicaltools',
            'delete mechanicaltools',












            'view services',
            'create services',
            'edit services',
            'delete services',



            'view boats',
            'create boats',
            'edit boats',
            'delete boats',






            'view caravans',
            'create caravans',
            'edit caravans',
            'delete caravans',

            'view cars',
            'create cars',
            'edit cars',
            'delete cars',






            'view motos',
            'create motos',
            'edit motos',
            'delete motos',

            'view scooters',
            'create scooters',
            'edit scooters',
            'delete scooters',

            'view taxiaeroports',
            'create taxiaeroports',
            'edit taxiaeroports',
            'delete taxiaeroports',

            'view transportations',
            'create transportations',
            'edit transportations',
            'delete transportations',

            'view velos',
            'create velos',
            'edit velos',
            'delete velos',












        ]);

        /** @var \Spatie\Permission\Models\Role $role */
        $role = Role::create(['name' => 'creator']);
        $role->givePermissionTo([
            'view categories',
            'create categories',
            'edit categories',
            'delete categories',

            'view listings',
            'create listings',
            'edit listings',
            'delete listings',


            'view collections',
            'create collections',
            'edit collections',
            'delete collections',


            'view onlinestores',
            'create onlinestores',
            'edit onlinestores',
            'delete onlinestores',

            'view reservations',
            'create reservations',
            'edit reservations',
            'delete reservations',

            'view customers',
            'create customers',
            'edit customers',
            'delete customers',


            'view reviews',
            'create reviews',
            'edit reviews',
            'delete reviews',


            'view discounts',
            'create discounts',
            'edit discounts',
            'delete discounts',

            'view tags',
            'create tags',
            'edit tags',
            'delete tags',

            'view items',
            'create items',
            'edit items',
            'delete items',
































            'view surfs',
            'create surfs',
            'edit surfs',
            'delete surfs',














            'view cameras',
            'create cameras',
            'edit cameras',
            'delete cameras',








            'view tours',
            'create tours',
            'edit tours',
            'delete tours',






            'view excursions',
            'create excursions',
            'edit excursions',
            'delete excursions',













































































            'view apartments',
            'create apartments',
            'edit apartments',
            'delete apartments',
















            'view riads',
            'create riads',
            'edit riads',
            'delete riads',






            'view villas',
            'create villas',
            'edit villas',
            'delete villas',




            'view activities',
            'create activities',
            'edit activities',
            'delete activities',























            'view electricaltools',
            'create electricaltools',
            'edit electricaltools',
            'delete electricaltools',






            'view mechanicaltools',
            'create mechanicaltools',
            'edit mechanicaltools',
            'delete mechanicaltools',












            'view services',
            'create services',
            'edit services',
            'delete services',



            'view boats',
            'create boats',
            'edit boats',
            'delete boats',






            'view caravans',
            'create caravans',
            'edit caravans',
            'delete caravans',

            'view cars',
            'create cars',
            'edit cars',
            'delete cars',






            'view motos',
            'create motos',
            'edit motos',
            'delete motos',

            'view scooters',
            'create scooters',
            'edit scooters',
            'delete scooters',

            'view taxiaeroports',
            'create taxiaeroports',
            'edit taxiaeroports',
            'delete taxiaeroports',

            'view transportations',
            'create transportations',
            'edit transportations',
            'delete transportations',

            'view velos',
            'create velos',
            'edit velos',
            'delete velos',












        ]);

        /** @var \Spatie\Permission\Models\Role $role */
        $role = Role::create(['name' => 'member']);
        $role->givePermissionTo([
            'view categories',
            'view listings',

            'view collections',
            'view customers',
            'view reviews',
            'view discounts',
            'view tags',
            'view items',

            'view onlinestores',






            'view reservations',












            'view surfs',





            'view cameras',




            'view tours',
            'view excursions',


























            'view apartments',







            'view riads',



            'view villas',

            'view activities',









            'view electricaltools',



            'view mechanicaltools',





            'view services',

            'view boats',



            'view caravans',

            'view cars',



            'view motos',

            'view scooters',

            'view taxiaeroports',

            'view transportations',

            'view velos',









        ]);
    }
}

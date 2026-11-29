<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use App\Models\Onlinestore;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Base for the rents.ma marketplace tests (tests/Feature/Rents).
 *
 * Every test runs inside a database transaction that is rolled back at the end
 * (DatabaseTransactions): nothing is ever saved, so the tests can run against the local database
 * without changing its data. They need the tables and roles of a normal install (migrations +
 * the seller / customer / super-admin roles).
 *
 * Run them:   php artisan test --testsuite=Feature --filter=Rents
 *        or:  php vendor/bin/phpunit tests/Feature/Rents
 *
 * Never on the production server: setUp() refuses when APP_URL is rents.ma.
 */
abstract class RentsTestCase extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();

        $host = (string) parse_url((string) config('app.url'), PHP_URL_HOST);
        if (str_ends_with($host, 'rents.ma')) {
            $this->fail('These tests must not run on the live site (APP_URL is ' . $host . '). Run them on a local copy.');
        }

        Mail::fake();
        Carbon::setTestNow(now()->setTime(10, 0));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    // ---- data -------------------------------------------------------------------------------

    protected function makeUser(string $role, array $attributes = []): User
    {
        $email = $attributes['email'] ?? 'test-' . Str::random(10) . '@test.local';
        $id = DB::table('users')->insertGetId(array_merge([
            'email' => $email,
            'password' => bcrypt('x'),
            'name' => 'Test ' . $role,
            'first_name' => 'Test',
            'last_name' => ucfirst($role),
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ], $attributes, ['email' => $email]));

        $user = User::find($id);
        $user->assignRole($role);
        app(\Spatie\Permission\PermissionRegistrar::class)->forgetCachedPermissions();

        return $user;
    }

    /** A store; by default approved and paying, in its free month. */
    protected function makeStore(User $owner, array $attributes = []): Onlinestore
    {
        $id = DB::table('onlinestores')->insertGetId(array_merge([
            'user_id' => $owner->id,
            'name' => 'Test Store ' . Str::random(5),
            'url' => 'test-store-' . Str::lower(Str::random(8)),
            'email' => 'store-' . Str::random(8) . '@test.local',
            'city' => 'tamraght',
            'status' => 'active',
            'admin_status' => Onlinestore::APPROVED,
            'approved_at' => now(),
            'is_verified' => true,
            'subscription_status' => 'trial',
            'subscription_ends_at' => now()->addDays(30)->endOfDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ], $attributes));

        return Onlinestore::withoutGlobalScopes()->find($id);
    }

    /** Give a store a complete, approved verification (legal identity + required documents). */
    protected function makeVerified(Onlinestore $store): Onlinestore
    {
        DB::table('store_business')->updateOrInsert(['onlinestore_id' => $store->id], [
            'legal_name' => 'Test SARL', 'legal_form' => 'SARL', 'rc_number' => 'RC-' . $store->id, 'manager_name' => 'Test Manager',
            'submitted_at' => now(), 'verified_at' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('onlinestores')->where('id', $store->id)->update(['legal_document' => '001234567000089', 'patente_number' => 'TP-1', 'cin_passport' => 'AB123456']);
        foreach (array_keys(array_filter(\App\Support\StoreVerification::DOCUMENTS, fn ($d) => $d['required'])) as $type) {
            DB::table('store_documents')->insert(['onlinestore_id' => $store->id, 'type' => $type, 'path' => "private/test/$type.pdf", 'status' => 'approved', 'created_at' => now(), 'updated_at' => now()]);
        }
        return Onlinestore::withoutGlobalScopes()->find($store->id);
    }

    protected function makeListing(Onlinestore $store, array $attributes = []): Listing
    {
        $listableType = DB::table('listings')->value('listable_type') ?: 'App\\Models\\Moto';
        $listableId = DB::table('motos')->insertGetId(['brand' => 'Test', 'created_at' => now(), 'updated_at' => now()]);

        $id = DB::table('listings')->insertGetId(array_merge([
            'user_id' => $store->user_id,
            'onlinestore_id' => $store->id,
            'category' => 'motorcycles',
            'title' => 'Test scooter ' . Str::random(5),
            'url' => 'test-scooter-' . Str::lower(Str::random(10)),
            'city' => 'tamraght',
            'price' => 100,
            'status' => 'active',
            'listable_type' => $listableType,
            'listable_id' => $listableId,
            'created_at' => now(),
            'updated_at' => now(),
        ], $attributes));

        return Listing::withoutGlobalScopes()->find($id);
    }

    /** The store's customer record for this guest (one per guest and store, as in the app). */
    protected function makeCustomer(User $guest, Onlinestore $store): int
    {
        $existing = DB::table('customers')->where('user_id', $guest->id)->where('seller_id', $store->user_id)->value('id');
        if ($existing) {
            return (int) $existing;
        }

        return DB::table('customers')->insertGetId([
            'user_id' => $guest->id,
            'seller_id' => $store->user_id,
            'name' => 'Test customer',
            'email' => $guest->email,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    protected function makeBooking(Listing $listing, User $guest, string $status, Carbon $start, Carbon $end, array $attributes = []): int
    {
        $store = Onlinestore::withoutGlobalScopes()->find($listing->onlinestore_id);

        return DB::table('reservations')->insertGetId(array_merge([
            'user_id' => $guest->id,
            'seller_id' => $listing->user_id,
            'customer_id' => $this->makeCustomer($guest, $store),
            'listing_id' => $listing->id,
            'onlinestore_id' => $listing->onlinestore_id,
            'name' => 'Test guest',
            'email' => $guest->email,
            'status' => $status,
            'total' => 300,
            'checkout_id' => Str::random(30),
            'reservationstart' => $start,
            'reservationsend' => $end,
            'created_at' => now(),
            'updated_at' => now(),
        ], $attributes));
    }

    /** Body of a valid public checkout for the given dates. */
    protected function checkoutBody(Carbon $start, Carbon $end, array $override = []): array
    {
        return array_merge([
            'firstName' => 'Guest',
            'lastName' => 'Test',
            'age' => 30,
            'nationality' => 'French',
            'fullAddress' => '1 rue de test',
            'email' => 'guest-' . Str::random(8) . '@test.local',
            'guests' => 1,
            'phoneNumber' => '+33600000000',
            'payment_method' => 'ondelivery',
            'reservationstart' => $start->toDateString(),
            'reservationsend' => $end->toDateString(),
        ], $override);
    }

    // ---- requests ---------------------------------------------------------------------------

    /**
     * One API request, as $user (or as a visitor). Each real request starts a fresh PHP process;
     * in a test they share one, so the public-page filters a public route switches on
     * (HidePausedListings, static on the models) are cleared before each request.
     */
    protected function api(string $method, string $uri, array $data = [], ?User $user = null, bool $jsonApi = false): TestResponse
    {
        Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        $this->app->forgetScopedInstances();   // like a new request on the server (SubscriptionSettings...)
        if ($user) {
            Sanctum::actingAs($user, ['*']);
        }

        $type = $jsonApi ? 'application/vnd.api+json' : 'application/json';
        $response = $this->json($method, '/api/v2/' . ltrim($uri, '/'), $data, ['Accept' => $type, 'Content-Type' => $type]);
        Model::clearBootedModels();

        return $response;
    }

    protected function store(Onlinestore $store): Onlinestore
    {
        return Onlinestore::withoutGlobalScopes()->find($store->id);
    }
}

<?php

namespace Tests\Feature\Rents;

use App\Mail\AccountStatusMail;
use App\Models\Onlinestore;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** admin.rents.ma: suspend / reactivate a customer or seller account; last sign-in recorded. */
class AccountControlTest extends RentsTestCase
{
    private function login(string $email, string $path = 'login')
    {
        $this->app['auth']->forgetGuards();
        return $this->postJson("/api/v2/$path", ['email' => $email, 'password' => 'x']);
    }

    public function test_only_super_admins_can_suspend(): void
    {
        $target = $this->makeUser('customer');
        $this->api('POST', "admin/users/{$target->id}/suspend", ['reason' => 'Fraudulent bookings'])->assertUnauthorized();
        $this->api('POST', "admin/users/{$target->id}/suspend", ['reason' => 'Fraudulent bookings'], $this->makeUser('seller'))->assertForbidden();
        $this->api('POST', "admin/users/{$target->id}/reactivate", [], $this->makeUser('customer'))->assertForbidden();
        $this->assertFalse($target->fresh()->isBlocked());
    }

    public function test_a_suspended_customer_is_signed_out_and_cannot_sign_in(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        $customer = $this->makeUser('customer', ['email' => 'suspend-me@test.local']);

        $this->login('suspend-me@test.local')->assertOk();
        $token = $this->login('suspend-me@test.local')->json('access_token');
        $this->assertNotNull($customer->fresh()->last_login_at, 'last sign-in recorded');
        $this->assertSame(2, DB::table('personal_access_tokens')->where('tokenable_id', $customer->id)->count());

        $this->api('POST', "admin/users/{$customer->id}/suspend", ['reason' => 'Fraudulent bookings', 'notify' => true], $admin)
            ->assertOk()->assertJsonPath('data.attributes.blocked', true);

        $this->assertSame('suspended', $customer->fresh()->status);
        $this->assertSame(0, DB::table('personal_access_tokens')->where('tokenable_id', $customer->id)->count(), 'signed out everywhere');
        $this->login('suspend-me@test.local')->assertForbidden()->assertJsonPath('message', 'This account is suspended. Please contact the rents.ma team.');
        Mail::assertQueued(AccountStatusMail::class, fn ($m) => $m->hasTo('suspend-me@test.local') && $m->event === 'suspended' && str_contains($m->render(), 'Fraudulent bookings'));

        // An old token (if one survived) is refused too
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v2/me', ['Authorization' => "Bearer $token"])->assertUnauthorized();
    }

    public function test_a_token_of_a_blocked_account_is_refused(): void
    {
        $customer = $this->makeUser('customer', ['email' => 'banned-token@test.local']);
        $token = $this->login('banned-token@test.local')->json('access_token');
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v2/me', ['Authorization' => "Bearer $token"])->assertOk();

        DB::table('users')->where('id', $customer->id)->update(['status' => 'banned']); // token kept on purpose
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v2/me', ['Authorization' => "Bearer $token"])->assertUnauthorized();
    }

    public function test_suspending_a_seller_hides_the_store_and_reactivating_brings_it_back(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller', ['email' => 'suspend-seller@test.local']);
        $store = $this->makeStore($seller);
        $ends = $store->subscription_ends_at->toDateString();

        $this->api('POST', "admin/users/{$seller->id}/suspend", ['reason' => 'Fake listings'], $admin)
            ->assertOk()->assertJsonPath('data.attributes.store_suspended', true);
        $this->assertSame(Onlinestore::SUSPENDED, $this->store($store)->admin_status);
        $this->login('suspend-seller@test.local', 'loginseller')->assertForbidden();
        Mail::assertNothingQueued(); // notify not asked

        $this->api('POST', "admin/users/{$seller->id}/reactivate", ['notify' => true], $admin)
            ->assertOk()->assertJsonPath('data.attributes.store_reinstated', true);
        $this->assertSame('active', $seller->fresh()->status);
        $this->assertSame(Onlinestore::APPROVED, $this->store($store)->admin_status);
        $this->assertSame($ends, $this->store($store)->subscription_ends_at->toDateString(), 'paid month kept');
        $this->login('suspend-seller@test.local', 'loginseller')->assertOk();
        Mail::assertQueued(AccountStatusMail::class, fn ($m) => $m->event === 'reactivated');
    }

    public function test_super_admins_cannot_be_suspended_and_a_reason_is_required(): void
    {
        $admin = $this->makeUser('super-admin');
        $other = $this->makeUser('super-admin');
        $this->api('POST', "admin/users/{$other->id}/suspend", ['reason' => 'Testing lockout'], $admin)->assertStatus(422);
        $this->assertFalse($other->fresh()->isBlocked());

        $customer = $this->makeUser('customer');
        $this->api('POST', "admin/users/{$customer->id}/suspend", ['reason' => ''], $admin)->assertStatus(422);
        $this->api('POST', 'admin/users/999999999/suspend', ['reason' => 'Nobody here'], $admin)->assertNotFound();
    }

    public function test_admin_lists_show_status_and_last_sign_in(): void
    {
        $admin = $this->makeUser('super-admin');
        $customer = $this->makeUser('customer', ['name' => 'Status Listtest', 'email' => 'status-list@test.local']);
        $this->login('status-list@test.local')->assertOk();
        DB::table('users')->where('id', $customer->id)->update(['status' => 'suspended']);

        $row = collect($this->api('GET', 'admin/customers?q=Status Listtest', [], $admin)->json('data'))->firstWhere('id', (string) $customer->id);
        $this->assertTrue($row['blocked']);
        $this->assertNotNull($row['last_login_at']);
    }
}

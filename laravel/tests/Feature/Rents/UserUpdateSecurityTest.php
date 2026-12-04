<?php

namespace Tests\Feature\Rents;

/**
 * PATCH users/{id}: an account may only change its own profile (a super-admin, any profile).
 * Before the fix, any signed-in account could change any other account's email, which allows
 * taking it over with "forgot password".
 */
class UserUpdateSecurityTest extends RentsTestCase
{
    private function profile(string $email): array
    {
        return ['firstName' => 'Test', 'lastName' => 'Person', 'emailAddress' => $email, 'phoneNumber' => '0600000000',
            'gender' => 'm', 'streetAddress' => 'Street', 'city' => 'Agadir', 'zipCode' => '80000', 'country' => 'Morocco'];
    }

    public function test_an_account_cannot_change_another_account(): void
    {
        $attacker = $this->makeUser('customer');
        $victim = $this->makeUser('seller', ['email' => 'update-victim@test.local']);

        $this->api('PATCH', "users/{$victim->id}", $this->profile('update-attacker@test.local'), $attacker, true)->assertForbidden();
        $this->assertSame('update-victim@test.local', $victim->fresh()->email);

        $admin = $this->makeUser('super-admin', ['email' => 'update-admin@test.local']);
        $this->api('PATCH', "users/{$admin->id}", $this->profile('update-attacker@test.local'), $attacker, true)->assertForbidden();
        $this->assertSame('update-admin@test.local', $admin->fresh()->email);

        $this->api('PATCH', "users/{$victim->id}", $this->profile('update-attacker@test.local'), null, true)->assertUnauthorized();
    }

    public function test_an_account_can_change_its_own_profile(): void
    {
        $user = $this->makeUser('customer');
        $this->api('PATCH', "users/{$user->id}", $this->profile('update-self@test.local'), $user, true)->assertOk();
        $this->assertSame('update-self@test.local', $user->fresh()->email);
    }

    public function test_a_new_email_must_be_confirmed_again(): void
    {
        \Illuminate\Support\Facades\Notification::fake();
        $user = $this->makeUser('customer', ['email' => 'old-address@test.local', 'email_verified_at' => now()]);

        $this->api('PATCH', "users/{$user->id}", $this->profile('new-address@test.local'), $user, true)
            ->assertOk()->assertJsonPath('email_changed', true);

        $this->assertNull($user->fresh()->email_verified_at);
        \Illuminate\Support\Facades\Notification::assertSentTo($user->fresh(), \Illuminate\Auth\Notifications\VerifyEmail::class);
    }

    public function test_same_email_keeps_the_account_verified(): void
    {
        \Illuminate\Support\Facades\Notification::fake();
        $user = $this->makeUser('customer', ['email' => 'same-address@test.local', 'email_verified_at' => now()]);

        // Other details changed, and the address only in letter case
        $this->api('PATCH', "users/{$user->id}", $this->profile('Same-Address@test.local'), $user, true)
            ->assertOk()->assertJsonPath('email_changed', false);

        $this->assertNotNull($user->fresh()->email_verified_at);
        \Illuminate\Support\Facades\Notification::assertNothingSent();
    }

    public function test_the_full_name_follows_first_and_last_name(): void
    {
        $user = $this->makeUser('customer', ['name' => 'Old Name', 'first_name' => 'Old', 'last_name' => 'Name']);

        $profile = $this->profile($user->email);
        $profile['firstName'] = '  Yasmine ';
        $profile['lastName'] = 'El  Amrani';
        $this->api('PATCH', "users/{$user->id}", $profile, $user, true)->assertOk();

        $this->assertSame('Yasmine El Amrani', $user->fresh()->name);
    }

    public function test_a_super_admin_can_change_any_profile(): void
    {
        $admin = $this->makeUser('super-admin');
        $user = $this->makeUser('seller');
        $this->api('PATCH', "users/{$user->id}", $this->profile('update-by-admin@test.local'), $admin, true)->assertOk();
        $this->assertSame('update-by-admin@test.local', $user->fresh()->email);
    }
}

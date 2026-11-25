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

    public function test_a_super_admin_can_change_any_profile(): void
    {
        $admin = $this->makeUser('super-admin');
        $user = $this->makeUser('seller');
        $this->api('PATCH', "users/{$user->id}", $this->profile('update-by-admin@test.local'), $admin, true)->assertOk();
        $this->assertSame('update-by-admin@test.local', $user->fresh()->email);
    }
}

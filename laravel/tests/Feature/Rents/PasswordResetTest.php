<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Password;

/**
 * Password reset endpoints: internal error text (mail server address...) is never sent to the
 * visitor, and a failing confirmation email does not turn a successful reset into an error.
 */
class PasswordResetTest extends RentsTestCase
{
    public function test_reset_succeeds_when_the_confirmation_email_fails(): void
    {
        $user = $this->makeUser('customer', ['email' => 'reset-mail-fails@test.local']);
        $token = Password::createToken($user);
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('smtp.internal-host:587 refused'));

        $response = $this->api('POST', 'password-reset', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'new-secret-123',
            'password_confirmation' => 'new-secret-123',
        ]);

        $response->assertOk();
        $this->assertTrue(Hash::check('new-secret-123', $user->fresh()->password));
        $this->assertStringNotContainsString('internal-host', $response->getContent());
    }

    public function test_forgot_password_error_does_not_reveal_details(): void
    {
        $user = $this->makeUser('customer', ['email' => 'forgot-mail-fails@test.local']);
        Password::shouldReceive('sendResetLink')->andThrow(new \RuntimeException('smtp.internal-host:587 refused'));

        $response = $this->api('POST', 'password-forgot', ['email' => $user->email, 'redirect_url' => 'https://rents.ma/fr/auth/password-reset']);

        $response->assertStatus(500)->assertJsonMissingPath('error');
        $this->assertStringNotContainsString('internal-host', $response->getContent());
    }
}

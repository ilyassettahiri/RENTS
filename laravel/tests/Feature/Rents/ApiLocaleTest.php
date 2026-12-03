<?php

namespace Tests\Feature\Rents;

/**
 * The API's own messages follow the X-Locale header the site and the portal send (2026-12-06):
 * French visitors saw "The email field is required." Without the header: English, as before.
 */
class ApiLocaleTest extends RentsTestCase
{
    public function test_checkout_errors_are_french_when_asked(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));

        $this->withHeader('X-Locale', 'fr')
            ->api('POST', "checkout/{$listing->category}/{$listing->url}", ['email' => 'not-an-email'])
            ->assertStatus(422)
            ->assertJsonPath('errors.email.0', 'Le champ adresse e-mail doit être une adresse e-mail valide.')
            ->assertJsonPath('errors.firstName.0', 'Le champ prénom est obligatoire.');
    }

    public function test_without_the_header_messages_stay_english(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));

        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", [])
            ->assertStatus(422)
            ->assertJsonPath('errors.firstName.0', 'The first name field is required.');
    }

    public function test_an_email_already_used_gets_a_clear_french_message(): void
    {
        $taken = $this->makeUser('customer');

        $response = $this->withHeader('X-Locale', 'fr')->postJson('/api/v2/register', [
            'name' => 'Test', 'email' => $taken->email, 'password' => 'Secret-pass-123', 'password_confirmation' => 'Secret-pass-123',
        ]);

        $response->assertStatus(422);
        $this->assertStringContainsString('Un compte existe déjà avec cette adresse e-mail', $response->json('errors.email.0'));
    }

    public function test_one_request_language_does_not_carry_over(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $url = "checkout/{$listing->category}/{$listing->url}";

        $this->withHeader('X-Locale', 'fr')->api('POST', $url, [])->assertJsonPath('errors.firstName.0', 'Le champ prénom est obligatoire.');
        $this->withHeader('X-Locale', 'xx')->api('POST', $url, [])->assertJsonPath('errors.firstName.0', 'The first name field is required.');
    }
}

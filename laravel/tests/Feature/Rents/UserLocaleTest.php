<?php

namespace Tests\Feature\Rents;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;

/**
 * Company emails follow the language chosen in the seller portal (users.locale). Before, they
 * were always French because seller sign-up records the nationality as Moroccan.
 */
class UserLocaleTest extends RentsTestCase
{
    private function signUp(?string $locale): User
    {
        $email = 'locale-' . uniqid() . '@test.local';
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/registerseller', array_filter([
            'name' => 'Surf Owner', 'first_name' => 'Surf', 'last_name' => 'Owner', 'email' => $email,
            'password' => 'Secret-pass-123', 'password_confirmation' => 'Secret-pass-123',
            'phone_number' => '+212600000124', 'locale' => $locale,
        ]))->assertSuccessful();

        return User::where('email', $email)->firstOrFail();
    }

    public function test_english_sign_up_gets_english_emails(): void
    {
        Notification::fake();
        $seller = $this->signUp('en');

        $this->assertSame('en', $seller->locale);
        $this->assertSame('en', $seller->sellerLocale());
        $this->assertSame('en', $seller->preferredLocale());
        Notification::assertSentTo($seller, VerifyEmail::class, fn ($n, $channels, $notifiable, $locale) => $locale === 'en');
    }

    public function test_french_or_no_language_stays_french(): void
    {
        Notification::fake();
        $this->assertSame('fr', $this->signUp('fr')->sellerLocale());
        $this->assertSame('fr', $this->signUp(null)->sellerLocale(), 'old portal versions send nothing');
        $this->assertNull($this->signUp('de')->locale, 'only fr / en are kept');
    }

    public function test_switching_language_in_the_portal_saves_it(): void
    {
        $seller = $this->makeUser('seller');
        $this->assertSame('fr', $seller->sellerLocale(), 'existing companies: French as before');

        $this->api('PUT', 'me/locale', ['locale' => 'en'], $seller)->assertOk()->assertJson(['locale' => 'en']);
        $this->assertSame('en', $seller->fresh()->sellerLocale());

        $this->api('PUT', 'me/locale', ['locale' => 'es'], $seller)->assertStatus(422);
        $this->assertSame('en', $seller->fresh()->locale);
    }

    public function test_saving_the_language_needs_a_session(): void
    {
        $this->api('PUT', 'me/locale', ['locale' => 'en'])->assertStatus(401);
    }
}

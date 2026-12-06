<?php

namespace Tests\Feature\Rents;

use App\Mail\WelcomeMail;

/**
 * The welcome email goes to every new customer, who may book a rental or an activity: it speaks of
 * « prestataire » / "provider", not « loueur » (2026-12-05). The bullet about delivering rentals to
 * your hotel is only about renting, so it keeps « loueurs ».
 */
class WelcomeEmailTest extends RentsTestCase
{
    private function html(string $lang): string
    {
        $mail = new WelcomeMail($this->makeUser('customer'));
        $mail->lang = $lang;

        return $mail->render();
    }

    public function test_the_french_welcome_email_covers_rentals_and_activities(): void
    {
        $html = $this->html('fr');

        $this->assertStringContainsString('auprès de sociétés locales vérifiées', $html);
        $this->assertStringContainsString('Échangez avec le prestataire', $html);
        $this->assertStringContainsString('avant et pendant votre location ou activité', $html);
        $this->assertStringContainsString('Voir les locations et activités', $html);
        $this->assertStringContainsString('beaucoup de loueurs apportent votre location', $html);
        $this->assertStringNotContainsString('Échangez avec le loueur', $html);
        $this->assertStringNotContainsString('loueurs locaux', $html);
    }

    public function test_the_english_welcome_email_covers_rentals_and_activities(): void
    {
        $html = $this->html('en');

        $this->assertStringContainsString('Talk to the provider:', $html);
        $this->assertStringContainsString('before and during your rental or activity', $html);
        $this->assertStringContainsString('Explore rentals and activities', $html);
        $this->assertStringNotContainsString('Explore Available Rentals', $html);
    }
}

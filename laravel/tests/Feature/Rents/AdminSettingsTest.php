<?php

namespace Tests\Feature\Rents;

use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use App\Support\SubscriptionSettings;
use Illuminate\Support\Facades\DB;

/** admin.rents.ma > Settings: subscription price, free month, grace days and how to pay. */
class AdminSettingsTest extends RentsTestCase
{
    private function body(array $override = []): array
    {
        return array_replace_recursive([
            'price' => 250,
            'trial_days' => 14,
            'grace_days' => 3,
            'payment_instructions' => ['fr' => 'Virement TEST-RIB-FR', 'en' => 'Transfer TEST-RIB-EN'],
        ], $override);
    }

    public function test_only_super_admins_read_and_change_settings(): void
    {
        $seller = $this->makeUser('seller');
        $this->api('GET', 'admin/settings')->assertUnauthorized();
        $this->api('GET', 'admin/settings', [], $seller)->assertForbidden();
        $this->api('PUT', 'admin/settings', $this->body(), $seller)->assertForbidden();
        $this->assertSame(0, DB::table('platform_settings')->where('value', 'like', '%TEST-RIB%')->count());
    }

    public function test_config_file_is_used_until_something_is_saved(): void
    {
        DB::table('platform_settings')->delete();
        $a = $this->api('GET', 'admin/settings', [], $this->makeUser('super-admin'))->assertOk()->json();

        $this->assertSame((int) config('subscription.price'), $a['data']['price']);
        $this->assertSame((int) config('subscription.grace_days'), $a['data']['grace_days']);
        $this->assertSame(config('subscription.payment_instructions.fr'), $a['data']['payment_instructions']['fr']);
        $this->assertNull($a['meta']['last_change']);
    }

    public function test_out_of_range_values_are_refused(): void
    {
        $admin = $this->makeUser('super-admin');
        foreach ([['price' => 0], ['trial_days' => 91], ['grace_days' => -1], ['grace_days' => 31], ['payment_instructions' => ['fr' => '']], ['price' => 'abc']] as $bad) {
            $this->api('PUT', 'admin/settings', $this->body($bad), $admin)->assertStatus(422);
        }
        $this->assertSame(0, DB::table('platform_settings')->where('value', 'like', '%TEST-RIB%')->count());
    }

    public function test_saved_terms_are_used_everywhere(): void
    {
        $admin = $this->makeUser('super-admin', ['name' => 'Settings Testadmin']);
        $saved = $this->api('PUT', 'admin/settings', $this->body(['payment_instructions' => ['fr' => '<b>Virement</b> TEST-RIB-FR']]), $admin)->assertOk()->json();
        $this->assertSame('Virement TEST-RIB-FR', $saved['data']['payment_instructions']['fr'], 'no HTML kept');
        $this->assertSame('Settings Testadmin', $saved['meta']['last_change']['by']);

        // Store app: own subscription page and /me
        $company = $this->makeUser('seller');
        $store = $this->makeStore($company);
        $sub = $this->api('GET', 'my-subscription', [], $company)->json('data.attributes');
        $this->assertSame(250, $sub['price']);
        $this->assertSame(3, $sub['grace_days']);
        $this->assertStringContainsString('TEST-RIB-' . strtoupper($company->sellerLocale() === 'fr' ? 'fr' : 'en'), $sub['payment_instructions']);
        $this->assertSame(250, $this->api('GET', 'me', [], $company)->json('data.attributes.subscription_price'));

        // Emails
        $html = (new SubscriptionMail($this->store($store), 'remind'))->render();
        $this->assertStringContainsString('250', $html);
        $this->assertStringContainsString('TEST-RIB', $html);

        // Public terms (partner page)
        $this->api('GET', 'subscription-terms')->assertOk()->assertJsonPath('data.price', 250)->assertJsonPath('data.trial_days', 14);
    }

    public function test_new_free_month_and_grace_days_apply(): void
    {
        $admin = $this->makeUser('super-admin');
        $this->api('PUT', 'admin/settings', $this->body(), $admin)->assertOk();

        // Free month: next approval gets 14 days
        $pending = $this->makeVerified($this->makeStore($this->makeUser('seller'), ['admin_status' => Onlinestore::PENDING, 'approved_at' => null, 'subscription_ends_at' => null]));
        $this->api('POST', "admin/stores/{$pending->id}/approve", [], $admin)->assertOk();
        $this->assertTrue($this->store($pending)->subscription_ends_at->isSameDay(now()->addDays(14)));

        // Grace days: 3, so a store 5 days past its end date is hidden
        $late = $this->makeStore($this->makeUser('seller'), ['subscription_ends_at' => now()->subDays(5)->endOfDay()]);
        $this->assertSame(3, Onlinestore::graceDays());
        $this->assertFalse($this->store($late)->isSubscriptionLive());
        SubscriptionSettings::get()->save(['grace_days' => 7], $admin->id);
        $this->assertTrue($this->store($late)->isSubscriptionLive());
    }

    public function test_guide_rates_are_public_and_set_in_settings(): void
    {
        $this->api('GET', 'currency-rates')->assertOk()->assertJsonPath('data.base', 'MAD')->assertJsonStructure(['data' => ['rates' => ['EUR', 'GBP', 'USD']]]);

        $admin = $this->makeUser('super-admin');
        $body = $this->api('GET', 'admin/settings', [], $admin)->json('data');
        $this->api('PUT', 'admin/settings', array_merge($body, ['rates' => ['EUR' => 0.0935, 'GBP' => 0.08, 'USD' => 0.101]]), $admin)->assertOk();
        $this->assertEquals(0.0935, $this->api('GET', 'currency-rates')->json('data.rates.EUR'));

        $this->api('PUT', 'admin/settings', array_merge($body, ['rates' => ['EUR' => 9.2, 'GBP' => 0.08, 'USD' => 0.1]]), $admin)->assertStatus(422); // MAD per EUR by mistake
        $this->api('PUT', 'admin/settings', array_merge($body, ['rates' => ['EUR' => 0.09]]), $admin)->assertStatus(422);
    }
}

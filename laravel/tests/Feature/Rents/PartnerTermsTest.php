<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;
use App\Support\StoreVerification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

/** Partner terms acceptance: off until a version is set; then required before sending the application. */
class PartnerTermsTest extends RentsTestCase
{
    public function test_off_while_no_version_is_set(): void
    {
        config(['partners.terms_version' => null]);
        $seller = $this->makeUser('seller');
        $this->makeStore($seller);
        $this->api('GET', 'my-terms', [], $seller)->assertOk()->assertJsonPath('data.required', false);
        $this->api('POST', 'my-terms/accept', ['version' => '2026-12'], $seller)->assertStatus(422);
        $this->assertFalse($this->api('GET', 'me', [], $seller)->json('data.attributes.partner_terms_needed'));
    }

    public function test_accepting_records_version_date_and_ip(): void
    {
        config(['partners.terms_version' => '2026-12']);
        $seller = $this->makeUser('seller');
        $this->makeStore($seller);
        $this->assertTrue($this->api('GET', 'me', [], $seller)->json('data.attributes.partner_terms_needed'));

        $this->api('POST', 'my-terms/accept', ['version' => '2025-01'], $seller)->assertStatus(422); // old version
        $this->api('POST', 'my-terms/accept', ['version' => '2026-12'], $seller)->assertOk()->assertJsonPath('data.version', '2026-12');
        $this->api('POST', 'my-terms/accept', ['version' => '2026-12'], $seller)->assertOk(); // twice: one row
        $row = DB::table('terms_acceptances')->where('user_id', $seller->id)->first();
        $this->assertSame('2026-12', $row->version);
        $this->assertNotNull($row->ip);
        $this->assertSame(1, DB::table('terms_acceptances')->where('user_id', $seller->id)->count());
        $this->assertFalse($this->api('GET', 'me', [], $seller)->json('data.attributes.partner_terms_needed'));

        // A new version must be accepted again
        config(['partners.terms_version' => '2027-03']);
        $this->assertTrue($this->api('GET', 'me', [], $seller)->json('data.attributes.partner_terms_needed'));
    }

    public function test_the_application_cannot_be_sent_before_accepting(): void
    {
        Mail::fake();
        Storage::fake(StoreVerification::disk());
        config(['partners.terms_version' => '2026-12']);
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller, ['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        $this->api('PUT', 'my-verification', ['legal_name' => 'Terms SARL', 'legal_form' => 'SARL', 'rc_number' => '1', 'ice' => '001234567000089',
            'tp_number' => '2', 'manager_name' => 'M', 'manager_id_number' => 'AB1'], $seller)->assertOk();
        foreach (['rc', 'ice', 'tp', 'manager_id'] as $type) {
            \Illuminate\Database\Eloquent\Model::clearBootedModels();
            $this->app['auth']->forgetGuards();
            \Laravel\Sanctum\Sanctum::actingAs($seller, ['*']);
            $this->call('POST', '/api/v2/my-verification/documents', ['type' => $type], [], ['file' => UploadedFile::fake()->create("$type.pdf", 50, 'application/pdf')], ['HTTP_ACCEPT' => 'application/json'])->assertCreated();
        }

        $this->api('POST', 'my-verification/submit', [], $seller)->assertStatus(422)->assertJsonPath('message', 'Accept the partner terms before sending your application.');
        $this->api('POST', 'my-terms/accept', ['version' => '2026-12'], $seller)->assertOk();
        $this->api('POST', 'my-verification/submit', [], $seller)->assertOk();

        $admin = $this->makeUser('super-admin');
        $this->assertNotNull($this->api('GET', "admin/stores/{$store->id}/verification", [], $admin)->json('data.terms.accepted_at'));
    }
}

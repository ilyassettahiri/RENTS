<?php

namespace Tests\Feature\Rents;

use App\Models\Onlinestore;
use App\Models\User;
use App\Support\StoreVerification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

/**
 * Launch check, end to end through the real API: a new rental company signs up, opens its store,
 * sends its company documents and accepts the partner terms; rents.ma approves the documents and
 * the store; the company declares its subscription payment and rents.ma confirms it; a tourist
 * books one of its listings. (Only the listing is created with the test helper: the listing form
 * is a very large request covered elsewhere.)
 */
class PartnerJourneyTest extends RentsTestCase
{
    private function multipart(string $uri, array $data, User $user)
    {
        \Illuminate\Database\Eloquent\Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        \Laravel\Sanctum\Sanctum::actingAs($user, ['*']);
        return $this->call('POST', '/api/v2/' . $uri, $data, [], array_filter($data, fn ($v) => $v instanceof UploadedFile), ['HTTP_ACCEPT' => 'application/json']);
    }

    public function test_from_sign_up_to_first_booking(): void
    {
        Mail::fake();
        Storage::fake(StoreVerification::disk());
        config(['partners.terms_version' => '2026-12']);
        $admin = $this->makeUser('super-admin');
        $email = 'journey-' . uniqid() . '@test.local';

        // 1. Sign up as a rental company and sign in
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/registerseller', ['name' => 'Journey Owner', 'first_name' => 'Journey', 'last_name' => 'Owner', 'email' => $email,
            'password' => 'Secret-pass-123', 'password_confirmation' => 'Secret-pass-123', 'phone_number' => '+212600000123'])->assertSuccessful();
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/loginseller', ['email' => $email, 'password' => 'Secret-pass-123'])->assertOk();
        $seller = User::where('email', $email)->firstOrFail();
        $this->assertTrue($seller->hasRole('seller'));

        // 2. Open the store: waiting for review, nothing public yet
        $this->api('POST', 'onlinestores', ['data' => ['type' => 'onlinestores', 'attributes' => [
            'name' => 'Journey Rentals ' . uniqid(), 'email' => $email, 'description' => 'Scooters in Taghazout',
        ]]], $seller, true)->assertStatus(201);
        $store = Onlinestore::withoutGlobalScopes()->where('user_id', $seller->id)->firstOrFail();
        $this->assertSame(Onlinestore::PENDING, $store->admin_status);
        $listing = $this->makeListing($store, ['title' => 'Journey Scooter 125']);
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertNotFound();

        // 3. Company details, the four documents, the partner terms, then send
        $this->api('PUT', 'my-verification', ['legal_name' => 'Journey Rentals SARL', 'legal_form' => 'SARL', 'rc_number' => '54321', 'rc_city' => 'Agadir',
            'ice' => '001234567000089', 'tp_number' => '48000001', 'manager_name' => 'Journey Owner', 'manager_id_number' => 'JA112233'], $seller)->assertOk();
        foreach (['rc', 'ice', 'tp', 'manager_id'] as $type) {
            $this->multipart('my-verification/documents', ['type' => $type, 'file' => UploadedFile::fake()->create("$type.pdf", 80, 'application/pdf')], $seller)->assertCreated();
        }
        $this->api('POST', 'my-verification/submit', [], $seller)->assertStatus(422); // terms first
        $this->api('POST', 'my-terms/accept', ['version' => '2026-12'], $seller)->assertOk();
        $this->api('POST', 'my-verification/submit', [], $seller)->assertOk()->assertJsonPath('data.state', 'submitted');

        // 4. rents.ma: approval is blocked until the documents are approved
        $this->api('POST', "admin/stores/{$store->id}/approve", [], $admin)->assertStatus(422);
        foreach (DB::table('store_documents')->where('onlinestore_id', $store->id)->pluck('id') as $id) {
            $this->api('PATCH', "admin/store-documents/{$id}", ['status' => 'approved'], $admin)->assertOk();
        }
        $this->api('POST', "admin/stores/{$store->id}/approve", [], $admin)->assertOk();

        // Live on rents.ma, with the "Verified company" badge, in its free month
        $this->api('GET', "listings/{$listing->category}/{$listing->url}")->assertOk()->assertJsonPath('data.attributes.seller.verified', true);
        $store = Onlinestore::withoutGlobalScopes()->find($store->id);
        $this->assertSame('trial', $store->subscription_status);
        $this->api('GET', "stores/{$store->url}")->assertOk()->assertJsonPath('data.attributes.verified', true);

        // 5. The company declares its first payment, rents.ma confirms it
        $receipt = $this->multipart('my-subscription/receipts', ['amount' => 200, 'months' => 1, 'method' => 'bank_transfer', 'reference' => 'JOURNEY-' . uniqid(),
            'file' => UploadedFile::fake()->create('virement.pdf', 60, 'application/pdf')], $seller)->assertCreated()->json('data.id');
        $endBefore = $store->subscription_ends_at->copy();
        $this->api('POST', "admin/payment-receipts/{$receipt}/confirm", [], $admin)->assertOk();
        $store = Onlinestore::withoutGlobalScopes()->find($store->id);
        $this->assertSame('active', $store->subscription_status);
        $this->assertTrue($store->subscription_ends_at->isSameDay($endBefore->copy()->addMonthNoOverflow()));

        // 6. A tourist books the scooter
        $this->api('POST', "checkout/{$listing->category}/{$listing->url}", $this->checkoutBody(now()->addDays(10), now()->addDays(13), ['nationality' => 'German']))->assertOk();
        $this->assertSame(1, DB::table('reservations')->where('listing_id', $listing->id)->count());

        // Every step is in the activity history of this company
        $actions = DB::table('activity_log')->where('store_id', $store->id)->pluck('action')->unique()->values()->all();
        foreach (['verification.details_saved', 'verification.document_uploaded', 'verification.submitted', 'verification.document_approved',
                  'store.approval_changed', 'payment.receipt_sent', 'payment.receipt_confirmed', 'booking.created'] as $expected) {
            $this->assertContains($expected, $actions, "missing in the history: $expected");
        }
    }
}

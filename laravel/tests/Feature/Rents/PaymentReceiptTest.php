<?php

namespace Tests\Feature\Rents;

use App\Mail\AdminNoticeMail;
use App\Mail\CompanyMessageMail;
use App\Mail\SubscriptionMail;
use App\Models\Onlinestore;
use App\Support\StoreVerification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

/** Payment receipts: the company declares its payment, rents.ma confirms or refuses it. */
class PaymentReceiptTest extends RentsTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(StoreVerification::disk());
        Mail::fake();
    }

    private function send(string $method, string $uri, array $data, $user)
    {
        \Illuminate\Database\Eloquent\Model::clearBootedModels();
        $this->app['auth']->forgetGuards();
        if ($user) {
            \Laravel\Sanctum\Sanctum::actingAs($user, ['*']);
        }
        return $this->call($method, '/api/v2/' . $uri, $data, [], array_filter($data, fn ($v) => $v instanceof UploadedFile), ['HTTP_ACCEPT' => 'application/json']);
    }

    private function company(array $store = []): array
    {
        $seller = $this->makeUser('seller');
        $s = $this->makeStore($seller, array_merge(['email' => 'receipt-store@test.local', 'subscription_status' => 'trial', 'subscription_ends_at' => now()->addDays(3)->endOfDay()], $store));
        return [$seller, $s];
    }

    private function receipt(array $override = []): array
    {
        return array_merge(['amount' => 200, 'months' => 1, 'method' => 'bank_transfer', 'reference' => 'VIR-' . uniqid(), 'file' => UploadedFile::fake()->create('virement.pdf', 120, 'application/pdf')], $override);
    }

    public function test_a_company_declares_a_payment_and_the_team_is_told(): void
    {
        $this->makeUser('super-admin', ['email' => 'receipt-admin@test.local']);
        [$seller, $store] = $this->company();

        $res = $this->send('POST', 'my-subscription/receipts', $this->receipt(), $seller)->assertCreated();
        $this->assertSame('pending', $res->json('data.status'));
        $this->assertEquals(200, $res->json('data.expected_amount'));
        Mail::assertQueued(AdminNoticeMail::class, fn ($m) => $m->hasTo('receipt-admin@test.local'));

        $path = DB::table('payment_receipts')->where('onlinestore_id', $store->id)->value('path');
        $this->assertStringStartsWith('private/payment-receipts/', $path);
        $this->assertCount(1, $this->api('GET', 'my-subscription/receipts', [], $seller)->json('data'));
    }

    public function test_rules_for_receipts(): void
    {
        [$seller] = $this->company();
        $this->send('POST', 'my-subscription/receipts', $this->receipt(['file' => null]), $seller)->assertStatus(422);   // transfer needs a receipt
        $this->send('POST', 'my-subscription/receipts', $this->receipt(['method' => 'cash', 'file' => null]), $seller)->assertCreated(); // cash: optional
        $this->send('POST', 'my-subscription/receipts', $this->receipt(['months' => 13]), $seller)->assertStatus(422);
        $this->send('POST', 'my-subscription/receipts', $this->receipt(['paid_on' => now()->addDay()->toDateString()]), $seller)->assertStatus(422);

        [$free] = $this->company(['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $this->send('POST', 'my-subscription/receipts', $this->receipt(), $free)->assertStatus(422);
        [$pending] = $this->company(['admin_status' => Onlinestore::PENDING, 'approved_at' => null]);
        $this->send('POST', 'my-subscription/receipts', $this->receipt(), $pending)->assertStatus(422);
    }

    public function test_confirming_records_the_payment_and_extends_the_month(): void
    {
        $admin = $this->makeUser('super-admin');
        [$seller, $store] = $this->company();
        $id = $this->send('POST', 'my-subscription/receipts', $this->receipt(['months' => 2, 'amount' => 400]), $seller)->json('data.id');
        $endBefore = $this->store($store)->subscription_ends_at->copy();

        $pending = $this->api('GET', 'admin/payment-receipts', [], $admin)->assertOk();
        $this->assertGreaterThanOrEqual(1, $pending->json('meta.pending'));

        $this->api('POST', "admin/payment-receipts/{$id}/confirm", [], $admin)->assertOk()->assertJsonPath('data.status', 'confirmed');
        $after = $this->store($store);
        $this->assertSame('active', $after->subscription_status);
        $this->assertTrue($after->subscription_ends_at->isSameDay($endBefore->copy()->addMonthsNoOverflow(2)), 'two months added from the current end');
        $this->assertEquals(400, DB::table('payments')->where('onlinestore_id', $store->id)->value('amount'));
        Mail::assertQueued(SubscriptionMail::class, fn ($m) => $m->event === 'paid' && $m->hasTo('receipt-store@test.local'));

        $this->api('POST', "admin/payment-receipts/{$id}/confirm", [], $admin)->assertStatus(422); // only once
    }

    public function test_refusing_emails_the_reason_and_files_stay_private(): void
    {
        $admin = $this->makeUser('super-admin');
        [$seller, $store] = $this->company();
        $id = $this->send('POST', 'my-subscription/receipts', $this->receipt(), $seller)->json('data.id');

        $this->api('GET', "payment-receipts/{$id}/file", [], $seller)->assertOk();
        $this->api('GET', "payment-receipts/{$id}/file", [], $admin)->assertOk();
        $this->api('GET', "payment-receipts/{$id}/file", [], $this->makeUser('seller'))->assertNotFound();
        $this->api('GET', "payment-receipts/{$id}/file")->assertUnauthorized();

        $this->api('POST', "admin/payment-receipts/{$id}/reject", ['reason' => ''], $admin)->assertStatus(422);
        $this->api('POST', "admin/payment-receipts/{$id}/reject", ['reason' => 'Transfer not received yet'], $admin)->assertOk()->assertJsonPath('data.status', 'rejected');
        Mail::assertQueued(CompanyMessageMail::class, fn ($m) => $m->hasTo('receipt-store@test.local') && str_contains($m->messageText, 'Transfer not received yet'));
        $this->assertSame(0, DB::table('payments')->where('onlinestore_id', $store->id)->count(), 'nothing recorded');
    }

    public function test_only_super_admins_handle_receipts(): void
    {
        [$seller] = $this->company();
        $id = $this->send('POST', 'my-subscription/receipts', $this->receipt(), $seller)->json('data.id');
        $this->api('GET', 'admin/payment-receipts', [], $seller)->assertForbidden();
        $this->api('POST', "admin/payment-receipts/{$id}/confirm", [], $seller)->assertForbidden();
        $this->api('POST', "admin/payment-receipts/{$id}/reject", ['reason' => 'No no no no'], $this->makeUser('customer'))->assertForbidden();
    }
}

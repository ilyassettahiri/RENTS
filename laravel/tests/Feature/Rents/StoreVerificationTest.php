<?php

namespace Tests\Feature\Rents;

use App\Mail\CompanyMessageMail;
use App\Models\Onlinestore;
use App\Support\StoreVerification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

/** Verified businesses only: company details, private documents, review, approval gate. */
class StoreVerificationTest extends RentsTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(StoreVerification::disk());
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

    private function details(array $override = []): array
    {
        return array_merge(['legal_name' => 'Atlas Rent SARL', 'legal_form' => 'SARL', 'rc_number' => '12345', 'rc_city' => 'Agadir',
            'ice' => '001234567000089', 'tp_number' => '48123456', 'manager_name' => 'Youssef Amrani', 'manager_id_number' => 'JB123456'], $override);
    }

    private function pendingCompany(): array
    {
        $seller = $this->makeUser('seller', ['email' => 'verify-seller@test.local']);
        $store = $this->makeStore($seller, ['admin_status' => Onlinestore::PENDING, 'approved_at' => null, 'email' => 'verify-store@test.local']);
        return [$seller, $store];
    }

    private function uploadAll($seller): void
    {
        foreach (['rc', 'ice', 'tp', 'manager_id'] as $type) {
            $this->send('POST', 'my-verification/documents', ['type' => $type, 'file' => UploadedFile::fake()->create("$type.pdf", 200, 'application/pdf')], $seller)->assertCreated();
        }
    }

    public function test_a_company_completes_and_submits_its_application(): void
    {
        Mail::fake();
        [$seller, $store] = $this->pendingCompany();

        $v = $this->api('GET', 'my-verification', [], $seller)->assertOk()->json('data');
        $this->assertSame('incomplete', $v['state']);
        $this->assertCount(4, $v['missing_documents']);
        $this->api('POST', 'my-verification/submit', [], $seller)->assertStatus(422);

        $this->api('PUT', 'my-verification', $this->details(), $seller)->assertOk();
        $this->uploadAll($seller);
        $v = $this->api('GET', 'my-verification', [], $seller)->json('data');
        $this->assertSame('ready', $v['state']);
        $this->assertSame('Atlas Rent SARL', $v['details']['legal_name']);
        $this->assertSame('001234567000089', $v['details']['ice']);

        $this->api('POST', 'my-verification/submit', [], $seller)->assertOk()->assertJsonPath('data.state', 'submitted');
        $this->assertNotNull(DB::table('store_business')->where('onlinestore_id', $store->id)->value('submitted_at'));
    }

    public function test_details_are_validated_and_individuals_are_refused(): void
    {
        [$seller] = $this->pendingCompany();
        $this->api('PUT', 'my-verification', $this->details(['ice' => '12345']), $seller)->assertStatus(422);
        $this->api('PUT', 'my-verification', $this->details(['legal_form' => 'AUTO_ENTREPRENEUR']), $seller)->assertStatus(422);
        $this->api('PUT', 'my-verification', $this->details(['rc_number' => '']), $seller)->assertStatus(422);
    }

    public function test_only_documents_are_accepted_and_files_are_private(): void
    {
        [$seller, $store] = $this->pendingCompany();
        $path = tempnam(sys_get_temp_dir(), 'doc');
        file_put_contents($path, '<html><script>alert(1)</script></html>');
        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => new UploadedFile($path, 'rc.pdf', null, null, true)], $seller)->assertStatus(422);
        $this->send('POST', 'my-verification/documents', ['type' => 'nonsense', 'file' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')], $seller)->assertStatus(422);
        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('big.pdf', 10241, 'application/pdf')], $seller)->assertStatus(422);

        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('rc.pdf', 100, 'application/pdf')], $seller)->assertCreated();
        $doc = DB::table('store_documents')->where('onlinestore_id', $store->id)->first();
        $this->assertStringStartsWith('private/store-documents/', $doc->path);
        Storage::disk(StoreVerification::disk())->assertExists($doc->path);

        // The owner and super-admins can open it; nobody else (not even another seller)
        $this->api('GET', "store-documents/{$doc->id}/file", [], $seller)->assertOk()->assertHeader('Cache-Control', 'no-store, private');
        $this->api('GET', "store-documents/{$doc->id}/file", [], $this->makeUser('super-admin'))->assertOk();
        $this->api('GET', "store-documents/{$doc->id}/file", [], $this->makeUser('seller'))->assertNotFound();
        $this->api('GET', "store-documents/{$doc->id}/file", [], $this->makeUser('customer'))->assertNotFound();
        $this->api('GET', "store-documents/{$doc->id}/file")->assertUnauthorized();

        // Uploading the same type again replaces it (one current file per type)
        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('rc2.pdf', 100, 'application/pdf')], $seller)->assertCreated();
        $this->assertSame(1, DB::table('store_documents')->where('onlinestore_id', $store->id)->where('type', 'rc')->count());
        Storage::disk(StoreVerification::disk())->assertMissing($doc->path);
    }

    public function test_review_refusal_emails_and_approval_is_gated(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        [$seller, $store] = $this->pendingCompany();
        $this->api('PUT', 'my-verification', $this->details(), $seller)->assertOk();
        $this->uploadAll($seller);

        // Not verified: the store cannot be approved yet
        $this->api('POST', "admin/stores/{$store->id}/approve", [], $admin)->assertStatus(422);

        $docs = DB::table('store_documents')->where('onlinestore_id', $store->id)->pluck('id', 'type');
        $this->api('PATCH', "admin/store-documents/{$docs['rc']}", ['status' => 'rejected'], $admin)->assertStatus(422); // reason required
        $this->api('PATCH', "admin/store-documents/{$docs['rc']}", ['status' => 'rejected', 'reason' => 'The extract is older than 3 months'], $admin)
            ->assertOk()->assertJsonPath('data.state', 'changes_requested');
        Mail::assertQueued(CompanyMessageMail::class, fn ($m) => $m->hasTo('verify-store@test.local') && str_contains($m->messageText, 'older than 3 months'));

        // New RC uploaded, then everything approved: verified, and the store can be approved
        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('rc-new.pdf', 100, 'application/pdf')], $seller)->assertCreated();
        foreach (DB::table('store_documents')->where('onlinestore_id', $store->id)->pluck('id') as $id) {
            $this->api('PATCH', "admin/store-documents/{$id}", ['status' => 'approved'], $admin)->assertOk();
        }
        $this->assertSame('verified', $this->api('GET', "admin/stores/{$store->id}/verification", [], $admin)->json('data.state'));
        $this->assertNotNull(DB::table('store_business')->where('onlinestore_id', $store->id)->value('verified_at'));
        $this->api('POST', "admin/stores/{$store->id}/approve", [], $admin)->assertOk();

        // An approved document can't be replaced or removed by the company
        $this->send('POST', 'my-verification/documents', ['type' => 'ice', 'file' => UploadedFile::fake()->create('ice2.pdf', 100, 'application/pdf')], $seller)->assertStatus(422);
        $this->api('DELETE', 'my-verification/documents/' . $docs['ice'], [], $seller)->assertStatus(422);
    }

    public function test_only_super_admins_review_and_free_stores_are_exempt(): void
    {
        [$seller, $store] = $this->pendingCompany();
        $this->api('GET', "admin/stores/{$store->id}/verification", [], $seller)->assertForbidden();
        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('rc.pdf', 100, 'application/pdf')], $seller)->assertCreated();
        $id = DB::table('store_documents')->where('onlinestore_id', $store->id)->value('id');
        $this->api('PATCH', "admin/store-documents/{$id}", ['status' => 'approved'], $seller)->assertForbidden();

        $admin = $this->makeUser('super-admin');
        // rents.ma's own stores: free and already approved
        $owner = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $this->assertTrue($this->api('GET', "admin/stores/{$owner->id}/verification", [], $admin)->json('data.exempt'));

        // A new company store also reads "free" (column default) while it waits: NOT exempt
        $newCompany = $this->makeUser('seller');
        $pending = $this->makeStore($newCompany, ['admin_status' => Onlinestore::PENDING, 'approved_at' => null, 'subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null]);
        $this->assertFalse($this->api('GET', 'my-verification', [], $newCompany)->json('data.exempt'));
        $this->api('POST', "admin/stores/{$pending->id}/approve", [], $admin)->assertStatus(422);
    }

    public function test_a_file_that_cannot_be_stored_gives_a_clear_message_and_is_not_recorded(): void
    {
        [$seller, $store] = $this->pendingCompany();
        $broken = \Mockery::mock(\Illuminate\Contracts\Filesystem\Filesystem::class);
        $broken->shouldReceive('put')->andThrow(new \RuntimeException('storage is down'));
        Storage::set(StoreVerification::disk(), $broken);

        $this->send('POST', 'my-verification/documents', ['type' => 'rc', 'file' => UploadedFile::fake()->create('rc.pdf', 100, 'application/pdf')], $seller)
            ->assertStatus(503)
            ->assertJsonPath('message', 'Your file could not be saved right now. Please try again in a few minutes.');
        $this->assertSame(0, DB::table('store_documents')->where('onlinestore_id', $store->id)->count());
    }

    public function test_documents_use_the_private_r2_bucket_when_it_is_set(): void
    {
        config(['filesystems.documents_disk' => 'documents']);
        $this->assertSame('documents', StoreVerification::disk());
        $this->assertSame('private', config('filesystems.disks.documents.visibility'));
        $this->assertTrue(config('filesystems.disks.documents.throw'));
    }
}

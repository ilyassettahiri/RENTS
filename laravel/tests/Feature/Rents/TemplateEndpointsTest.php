<?php

namespace Tests\Feature\Rents;

use App\Models\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Endpoints left over from the original template (reviewfronts, paymentfronts, helps...). Their
 * create / edit actions all wrote to the "collections" table: any signed-in account could edit any
 * collection (and delete its picture) or upload images without limit. None of the apps writes
 * through them, so they are read-only now (reading is unchanged).
 */
class TemplateEndpointsTest extends RentsTestCase
{
    /** Read-only now: create / edit / delete refused. */
    private const READ_ONLY = [
        'drafts', 'boosteds', 'accounts', 'finances', 'invoices', 'payments', 'plans', 'securities',
        'trackings', 'helps', 'accountfronts', 'checkouts', 'invoicefronts', 'paymentfronts', 'reviewfronts',
    ];

    private function body(string $type, ?string $id = null): array
    {
        $attributes = ['name' => 'Hacked', 'description' => 'Changed by someone else'];
        return ['data' => array_filter(['type' => $type, 'id' => $id, 'attributes' => $attributes])];
    }

    public function test_nobody_can_create_or_edit_through_the_template_endpoints(): void
    {
        $owner = $this->makeUser('seller');
        $collectionId = DB::table('collections')->insertGetId(['name' => 'Summer offers', 'description' => 'Owner text', 'user_id' => $owner->id, 'seller_id' => $owner->id, 'created_at' => now(), 'updated_at' => now()]);
        $customer = $this->makeUser('customer');
        $before = DB::table('collections')->count();

        foreach (self::READ_ONLY as $type) {
            $create = $this->api('POST', $type, $this->body($type), $customer, true);
            $this->assertContains($create->status(), [404, 405], "POST {$type} should be refused, got {$create->status()}");

            $edit = $this->api('PATCH', "{$type}/{$collectionId}", $this->body($type, (string) $collectionId), $customer, true);
            $this->assertContains($edit->status(), [404, 405], "PATCH {$type} should be refused, got {$edit->status()}");

            $delete = $this->api('DELETE', "{$type}/{$collectionId}", [], $customer, true);
            $this->assertContains($delete->status(), [404, 405], "DELETE {$type} should be refused, got {$delete->status()}");
        }

        $this->assertSame($before, DB::table('collections')->count());
        $this->assertSame('Summer offers', DB::table('collections')->where('id', $collectionId)->value('name'));
    }

    public function test_teams_can_no_longer_be_created_through_the_template_store(): void
    {
        $seller = $this->makeUser('seller');
        $before = DB::table('collections')->count();
        $response = $this->api('POST', 'teams', $this->body('teams'), $seller, true);
        $this->assertContains($response->status(), [404, 405]);
        $this->assertSame($before, DB::table('collections')->count());
    }

    public function test_reading_still_works(): void
    {
        $seller = $this->makeUser('seller');
        foreach (['drafts', 'boosteds', 'payments', 'plans', 'invoices'] as $type) {
            $status = $this->api('GET', $type, [], $seller, true)->status();
            $this->assertNotContains($status, [404, 405], "GET {$type} should still answer, got {$status}");
        }
    }

    /** Chat is off for launch: its endpoints (and the messagefronts leftover) answer nothing. */
    public function test_chat_endpoints_are_switched_off(): void
    {
        $user = $this->makeUser('customer');
        foreach (['GET chat/conversations', 'GET chat/check?userID=1', 'GET chat/conversation?id=1', 'GET chat/clickconversation?id=1',
                  'POST chat/sendmessage', 'POST chat/createconversation?userID=1', 'GET messagefronts'] as $call) {
            [$method, $uri] = explode(' ', $call, 2);
            $this->api($method, $uri, [], $user)->assertNotFound();
        }
    }
}

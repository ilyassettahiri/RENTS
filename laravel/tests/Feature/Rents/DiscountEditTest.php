<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/**
 * Editing a promo code updates it (the edit page saved through "create", so every edit made a
 * second code with the same name) and moves it to the newly chosen listings.
 */
class DiscountEditTest extends RentsTestCase
{
    public function test_editing_updates_the_code_and_its_listings(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $a = $this->makeListing($store);
        $b = $this->makeListing($store);
        $foreign = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $id = DB::table('discounts')->insertGetId([
            'user_id' => $seller->id, 'seller_id' => $seller->id, 'code' => 'SUMMER10', 'discountvalue' => 10,
            'applies_to' => 'product', 'requirements' => 'nominimum', 'status' => 'active', 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('listings')->where('id', $a->id)->update(['discount_id' => $id]);

        $this->api('PATCH', "discounts/{$id}", ['data' => ['type' => 'discounts', 'id' => (string) $id, 'attributes' => [
            'code' => 'summer15', 'discountvalue' => '15', 'applies_to' => 'product', 'requirements' => 'purchaseamount',
            'purchaseamount' => '300', 'listings_id' => [$b->id, $foreign->id], 'collections_id' => [],
        ]]], $seller, true)->assertOk();

        $this->assertSame(1, DB::table('discounts')->where('seller_id', $seller->id)->count(), 'no second code');
        $row = DB::table('discounts')->find($id);
        $this->assertSame(['SUMMER15', 15.0, 'purchaseamount', 300.0], [$row->code, (float) $row->discountvalue, $row->requirements, (float) $row->purchaseamount]);
        $this->assertNull(DB::table('listings')->where('id', $a->id)->value('discount_id'), 'no longer chosen');
        $this->assertEquals($id, DB::table('listings')->where('id', $b->id)->value('discount_id'));
        $this->assertNull(DB::table('listings')->where('id', $foreign->id)->value('discount_id'), "another company's listing");
    }

    public function test_another_company_cannot_edit_it(): void
    {
        $owner = $this->makeUser('seller');
        $id = DB::table('discounts')->insertGetId(['user_id' => $owner->id, 'seller_id' => $owner->id, 'code' => 'OWN10', 'discountvalue' => 10, 'created_at' => now(), 'updated_at' => now()]);

        $this->api('PATCH', "discounts/{$id}", ['data' => ['type' => 'discounts', 'id' => (string) $id, 'attributes' => ['code' => 'HACK']]], $this->makeUser('seller'), true)
            ->assertNotFound();
        $this->assertSame('OWN10', DB::table('discounts')->where('id', $id)->value('code'));
    }
}

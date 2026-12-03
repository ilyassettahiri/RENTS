<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use App\Models\Onlinestore;

/**
 * The portal's create form used to fill in rents.ma's phone and a Tamraght address. A company
 * listing saved with them gets the company's own details instead; rents.ma's own stores keep them.
 */
class ListingRentsDefaultsTest extends RentsTestCase
{
    private function companyListing(array $store = [], array $owner = [], array $listing = []): Listing
    {
        $seller = $this->makeUser('seller', $owner);
        $shop = $this->makeStore($seller, array_merge([
            'phone' => '+212611223344', 'address' => '105 Av. Hassan II, Agadir', 'city' => 'agadir', 'zip' => '80000',
        ], $store));

        return Listing::withoutGlobalScopes()->find($this->makeListing($shop, $listing)->id);
    }

    private function useOldDefaults(Listing $listing): Listing
    {
        $listing->phone = '+212673044836';
        $listing->address = Listing::OLD_DEFAULT_ADDRESS;
        $listing->city = 'Tamraght';
        $listing->zip = '80023';
        $listing->save();

        return $listing->fresh();
    }

    public function test_company_listing_gets_the_store_phone_and_address(): void
    {
        $l = $this->useOldDefaults($this->companyListing());

        $this->assertSame('+212611223344', $l->phone);
        $this->assertSame('105 Av. Hassan II, Agadir', $l->address);
        $this->assertSame('agadir', $l->city);
        $this->assertSame('80000', $l->zip);
    }

    public function test_without_a_store_phone_the_owner_phone_is_used(): void
    {
        $l = $this->useOldDefaults($this->companyListing(['phone' => null], ['phone_number' => '+212700000001']));

        $this->assertSame('+212700000001', $l->phone);
    }

    public function test_nothing_known_means_nothing_changes(): void
    {
        $l = $this->useOldDefaults($this->companyListing(['phone' => null, 'address' => null]));

        $this->assertSame('+212673044836', $l->phone);
        $this->assertSame(Listing::OLD_DEFAULT_ADDRESS, $l->address);
    }

    public function test_other_formats_of_the_number_are_caught(): void
    {
        $l = $this->companyListing();
        $l->phone = '00212 673 044 836';
        $l->save();

        $this->assertSame('+212611223344', $l->fresh()->phone);
    }

    public function test_rents_own_free_store_keeps_its_details(): void
    {
        $l = $this->useOldDefaults($this->companyListing(['subscription_status' => Onlinestore::FREE]));

        $this->assertSame('+212673044836', $l->phone);
        $this->assertSame(Listing::OLD_DEFAULT_ADDRESS, $l->address);
    }

    public function test_a_real_tamraght_address_is_left_alone(): void
    {
        $l = $this->companyListing();
        $l->address = 'Rue de la plage, Tamraght';
        $l->city = 'tamraght';
        $l->phone = '+212655555555';
        $l->save();

        $l = $l->fresh();
        $this->assertSame('Rue de la plage, Tamraght', $l->address);
        $this->assertSame('tamraght', $l->city);
        $this->assertSame('+212655555555', $l->phone);
    }

    public function test_command_lists_without_saving_then_fixes(): void
    {
        $company = $this->companyListing();
        $own = $this->companyListing(['subscription_status' => Onlinestore::FREE]);
        \Illuminate\Support\Facades\DB::table('listings')->whereIn('id', [$company->id, $own->id])
            ->update(['phone' => '+212673044836', 'address' => Listing::OLD_DEFAULT_ADDRESS]);

        $this->artisan('listings:fix-rents-defaults')->assertSuccessful();
        $this->assertSame('+212673044836', $company->fresh()->phone);

        $this->artisan('listings:fix-rents-defaults --fix')->assertSuccessful();
        $this->assertSame('+212611223344', $company->fresh()->phone);
        $this->assertSame('105 Av. Hassan II, Agadir', $company->fresh()->address);
        $this->assertSame('+212673044836', $own->fresh()->phone);
    }

    public function test_command_names_companies_with_nothing_to_use(): void
    {
        $l = $this->companyListing(['phone' => null, 'address' => null, 'name' => 'Empty Phone Co']);
        \Illuminate\Support\Facades\DB::table('listings')->where('id', $l->id)->update(['phone' => '+212673044836']);

        $this->artisan('listings:fix-rents-defaults')
            ->expectsOutputToContain('no phone or address of its own')
            ->assertSuccessful();
    }
}

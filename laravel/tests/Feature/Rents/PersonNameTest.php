<?php

namespace Tests\Feature\Rents;

use App\Mail\NewBookingSellerMail;
use App\Models\Reservation;
use App\Support\PersonName;
use Illuminate\Support\Facades\DB;

/** Customer names typed all in lowercase or capitals are shown properly in emails to companies. */
class PersonNameTest extends RentsTestCase
{
    public function test_names_typed_in_one_case_get_capitals_and_mixed_case_stays(): void
    {
        $this->assertSame('Ilyass Ettahiri', PersonName::display('ilyass ettahiri'));
        $this->assertSame('Anna Keller', PersonName::display('ANNA KELLER'));
        $this->assertSame('Jean-Pierre O\'Neil', PersonName::display('jean-pierre o\'neil'));
        $this->assertSame('Élodie Durand', PersonName::display('  élodie   durand '));
        $this->assertSame('McDonald', PersonName::display('McDonald'));
        $this->assertSame('van der Berg', PersonName::display('van der Berg'));
        $this->assertNull(PersonName::display(null));
    }

    public function test_the_new_booking_email_shows_the_customer_name_with_capitals(): void
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')));
        $start = now()->addDays(5)->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'pending', $start, $start->copy()->addDays(2), [
            'name' => 'ilyass ettahiri', 'first_name' => 'ilyass', 'last_name' => 'ettahiri', 'phone' => '+212600000001',
        ]);

        $html = (new NewBookingSellerMail(Reservation::with('listing.user')->find($id)))->render();

        $this->assertStringContainsString('Ilyass Ettahiri', $html);
        $this->assertStringNotContainsString('ilyass ettahiri', $html);
        // WhatsApp greeting prepared for the company ("Bonjour Ilyass," / "Hello Ilyass,")
        $this->assertMatchesRegularExpression('/(Bonjour|Hello)(%20|\+| )Ilyass/', $html);
    }
}

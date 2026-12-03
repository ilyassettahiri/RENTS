<?php

namespace Tests\Feature\Rents;

use App\Mail\PickupReminderMail;
use App\Models\Reservation;

/** The pickup reminder's checklist fits what was booked (no driving licence for an airport taxi). */
class PickupReminderChecklistTest extends RentsTestCase
{
    private function html(string $category): string
    {
        $listing = $this->makeListing($this->makeStore($this->makeUser('seller')), ['category' => $category]);
        $start = now()->addDay()->setTime(10, 0);
        $id = $this->makeBooking($listing, $this->makeUser('customer'), 'upcoming', $start, $start->copy()->addDays(2));
        $mail = new PickupReminderMail(Reservation::with(['listing.user', 'user'])->find($id));
        $mail->lang = 'en';

        return $mail->render();
    }

    public function test_vehicles_ask_for_a_driving_licence(): void
    {
        $this->assertStringContainsString('driving licence', $this->html('scooters'));
    }

    public function test_airport_taxis_ask_for_the_flight_number_not_a_licence(): void
    {
        $html = $this->html('airport-taxis');
        $this->assertStringContainsString('flight number', $html);
        $this->assertStringNotContainsString('licence', $html);
    }

    public function test_storage_and_surf_only_need_an_id(): void
    {
        $html = $this->html('services');
        $this->assertStringContainsString('Bring an ID card or passport.', $html);
        $this->assertStringNotContainsString('licence', $html);
    }
}

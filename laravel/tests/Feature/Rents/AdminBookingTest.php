<?php

namespace Tests\Feature\Rents;

use App\Mail\CompanyMessageMail;
use App\Mail\ReservationCancelledMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** admin.rents.ma: one booking, and changing its status (disputes). */
class AdminBookingTest extends RentsTestCase
{
    private function setUpBooking(string $status = 'upcoming'): array
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller, ['name' => 'Booking Detail Store', 'email' => 'booking-store@test.local']);
        $listing = $this->makeListing($store, ['title' => 'Booking Detail Scooter']);
        $guest = $this->makeUser('customer', ['email' => 'booking-guest@test.local']);
        $id = $this->makeBooking($listing, $guest, $status, now()->addDays(3), now()->addDays(5), ['total' => 450, 'email' => 'booking-guest@test.local', 'name' => 'Booking Guest']);
        return [$id, $store, $listing, $guest];
    }

    public function test_only_super_admins(): void
    {
        [$id] = $this->setUpBooking();
        $this->api('GET', "admin/bookings/{$id}")->assertUnauthorized();
        $this->api('GET', "admin/bookings/{$id}", [], $this->makeUser('seller'))->assertForbidden();
        $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'completed'], $this->makeUser('customer'))->assertForbidden();
        $this->assertSame('upcoming', DB::table('reservations')->where('id', $id)->value('status'));
    }

    public function test_full_booking(): void
    {
        [$id, $store, $listing] = $this->setUpBooking();
        $d = $this->api('GET', "admin/bookings/{$id}", [], $this->makeUser('super-admin'))->assertOk()->json('data');
        $this->assertSame('Booking Guest', $d['customer']['name']);
        $this->assertSame('booking-guest@test.local', $d['customer']['email']);
        $this->assertSame('Booking Detail Scooter', $d['listing']['title']);
        $this->assertSame((string) $store->id, $d['store']['id']);
        $this->assertEquals(450, $d['total']);
        $this->api('GET', 'admin/bookings/999999999', [], $this->makeUser('super-admin'))->assertNotFound();
    }

    public function test_cancel_with_reason_emails_both_sides_and_is_recorded(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        [$id, $store] = $this->setUpBooking();

        $res = $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'canceled', 'reason' => 'Vehicle broken down', 'notify' => true], $admin)->assertOk();

        $this->assertSame('canceled', DB::table('reservations')->where('id', $id)->value('status'));
        $this->assertEqualsCanonicalizing(['customer', 'company'], $res->json('data.emailed'));
        Mail::assertQueued(ReservationCancelledMail::class, fn ($m) => $m->hasTo('booking-guest@test.local') && $m->reason === 'Vehicle broken down');
        Mail::assertQueued(CompanyMessageMail::class, fn ($m) => $m->hasTo('booking-store@test.local') && str_contains($m->messageText, 'Vehicle broken down'));

        $log = DB::table('activity_log')->where('action', 'booking.status_changed_by_admin')->where('subject_id', $id)->first();
        $this->assertSame($admin->id, (int) $log->user_id);
        $this->assertSame((int) $store->id, (int) $log->store_id);
        $this->assertSame('Vehicle broken down', json_decode($log->details, true)['reason']);
        $this->assertSame(0, DB::table('activity_log')->where('action', 'booking.status_changed')->where('subject_id', $id)->count(), 'one line, not two');
    }

    public function test_a_reason_is_required_to_cancel_and_no_email_without_notify(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        [$id] = $this->setUpBooking();

        $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'canceled'], $admin)->assertStatus(422);
        $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'nonsense'], $admin)->assertStatus(422);
        $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'upcoming'], $admin)->assertStatus(422); // already

        $this->api('PATCH', "admin/bookings/{$id}/status", ['status' => 'completed'], $admin)->assertOk();
        $this->assertSame('completed', DB::table('reservations')->where('id', $id)->value('status'));
        Mail::assertNothingQueued();
    }
}

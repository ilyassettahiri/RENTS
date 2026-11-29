<?php

namespace Tests\Feature\Rents;

use App\Models\Listing;
use App\Models\Reservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** Activity history (admin.rents.ma > Activity): what is recorded, who can read it, cleanup. */
class ActivityLogTest extends RentsTestCase
{
    private function last(string $action, array $where = [])
    {
        return DB::table('activity_log')->where('action', $action)->where($where)->orderByDesc('id')->first();
    }

    public function test_only_super_admins_read_the_history(): void
    {
        $this->api('GET', 'admin/activity')->assertUnauthorized();
        $this->api('GET', 'admin/activity', [], $this->makeUser('seller'))->assertForbidden();
        $this->api('GET', 'admin/activity', [], $this->makeUser('customer'))->assertForbidden();
        $this->api('GET', 'admin/activity', [], $this->makeUser('super-admin'))->assertOk();
    }

    public function test_sign_up_and_sign_in_are_recorded(): void
    {
        // Same as RegisterController (User::create): the model event records the sign-up
        $user = \App\Models\User::create(['name' => 'Activity Signup', 'first_name' => 'A', 'last_name' => 'S', 'email' => 'activity-signin@test.local', 'password' => 'x']); // hashed by the model
        $user->assignRole('customer');
        app(\Spatie\Permission\PermissionRegistrar::class)->forgetCachedPermissions();
        $this->assertNotNull($this->last('account.created', ['subject_id' => $user->id]));

        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/login', ['email' => 'activity-signin@test.local', 'password' => 'x'])->assertOk();
        $row = $this->last('account.signed_in', ['user_id' => $user->id]);
        $this->assertNotNull($row);
        $this->assertSame('customer', $row->actor_role);
        $this->assertNotNull($row->ip);
    }

    public function test_failed_and_blocked_sign_ins_are_recorded(): void
    {
        $user = $this->makeUser('seller', ['email' => 'activity-failed@test.local']);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/loginseller', ['email' => 'activity-failed@test.local', 'password' => 'wrong'])->assertStatus(400);
        $row = $this->last('account.sign_in_failed', ['target_user_id' => $user->id]);
        $this->assertNotNull($row);
        $this->assertSame('guest', $row->actor_role);
        $this->assertNull($row->user_id);
        $this->assertNotNull($row->ip);
        $this->assertStringNotContainsString('wrong', (string) $row->details, 'the tried password is never kept');

        DB::table('users')->where('id', $user->id)->update(['status' => 'suspended']);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v2/login', ['email' => 'activity-failed@test.local', 'password' => 'x'])->assertForbidden();
        $this->assertNotNull($this->last('account.sign_in_blocked', ['target_user_id' => $user->id]));

        $guests = collect($this->api('GET', 'admin/activity?role=guest&user=' . $user->id, [], $this->makeUser('super-admin'))->assertOk()->json('data'));
        $this->assertEqualsCanonicalizing(['account.sign_in_failed', 'account.sign_in_blocked'], $guests->pluck('action')->unique()->values()->all());
    }

    public function test_listing_and_booking_changes_are_recorded_with_who_and_what(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $listing = $this->makeListing($store, ['title' => 'Activity Scooter']);

        $this->actingAs($seller, 'sanctum');
        $model = Listing::withoutGlobalScopes()->find($listing->id);
        $model->status = 'inactive';
        $model->price = 150;
        $model->save();

        $row = $this->last('listing.status_changed', ['subject_id' => $listing->id]);
        $this->assertSame($seller->id, (int) $row->user_id);
        $this->assertSame($store->id, (int) $row->store_id);
        $d = json_decode($row->details, true);
        $this->assertEqualsCanonicalizing(['status', 'price'], $d['fields']);
        $this->assertSame('inactive', $d['values']['status'][1]);

        $guest = $this->makeUser('customer');
        $booking = $this->makeBooking($listing, $guest, 'upcoming', now()->addDays(3), now()->addDays(5));
        $b = Reservation::find($booking);
        $b->status = 'canceled';
        $b->save();
        $row = $this->last('booking.status_changed', ['subject_id' => $booking]);
        $this->assertSame($store->id, (int) $row->store_id);
        $this->assertSame($guest->id, (int) $row->target_user_id);
    }

    public function test_private_data_is_never_stored(): void
    {
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $s = \App\Models\Onlinestore::withoutGlobalScopes()->find($store->id);
        $s->cin_passport = 'SECRETCIN999';
        $s->name = 'Activity Store Renamed';
        $s->save();
        $u = \App\Models\User::find($seller->id);
        $u->password = bcrypt('new-secret');
        $u->save();

        $all = DB::table('activity_log')->where('store_id', $store->id)->orWhere('target_user_id', $seller->id)->get();
        $blob = json_encode($all);
        $this->assertStringNotContainsString('SECRETCIN999', $blob);
        $this->assertStringNotContainsString('cin_passport', $blob);
        $this->assertStringNotContainsString('new-secret', $blob);
        $this->assertNotNull($this->last('account.password_changed', ['subject_id' => $seller->id]), 'the fact is kept, never the value');
    }

    public function test_admin_decisions_are_recorded_with_their_reason(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller, ['email' => 'activity-store@test.local']);

        $this->api('POST', "admin/users/{$seller->id}/suspend", ['reason' => 'Activity test reason'], $admin)->assertOk();
        $row = $this->last('account.suspended', ['subject_id' => $seller->id]);
        $this->assertSame($admin->id, (int) $row->user_id);
        $this->assertSame('super-admin', $row->actor_role);
        $this->assertSame('Activity test reason', json_decode($row->details, true)['reason']);
        $this->assertSame(0, DB::table('activity_log')->where('action', 'account.status_changed')->where('subject_id', $seller->id)->count(), 'one line, not two');
        $this->assertNotNull($this->last('store.approval_changed', ['store_id' => $store->id]));

        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => 'Activity subject', 'message' => 'Private text'], $admin)->assertOk();
        $msg = $this->last('store.message_sent', ['store_id' => $store->id]);
        $this->assertSame('Activity subject', json_decode($msg->details, true)['subject']);
        $this->assertStringNotContainsString('Private text', $msg->details, 'message text is not kept');
    }

    public function test_filters_by_account_company_and_type(): void
    {
        $admin = $this->makeUser('super-admin');
        $seller = $this->makeUser('seller');
        $store = $this->makeStore($seller);
        $listing = $this->makeListing($store);
        $customer = $this->makeUser('customer');
        $booking = Reservation::find($this->makeBooking($listing, $customer, 'upcoming', now()->addDays(2), now()->addDays(3)));
        $booking->status = 'completed';
        $booking->save();

        $byStore = collect($this->api('GET', "admin/activity?store={$store->id}", [], $admin)->assertOk()->json('data'));
        $this->assertTrue($byStore->every(fn ($r) => $r['store']['id'] === (string) $store->id));
        $this->assertTrue($byStore->pluck('action')->contains('booking.status_changed'));

        $bookingsOnly = collect($this->api('GET', "admin/activity?store={$store->id}&type=booking", [], $admin)->json('data'));
        $this->assertTrue($bookingsOnly->isNotEmpty() && $bookingsOnly->every(fn ($r) => str_starts_with($r['action'], 'booking.')));

        // ?user= : what the account did or what concerns it (here, the customer's booking)
        $theirs = collect($this->api('GET', "admin/activity?user={$customer->id}", [], $admin)->json('data'));
        $this->assertTrue($theirs->pluck('action')->contains('booking.status_changed'));

        $this->api('GET', 'admin/activity?type=nonsense', [], $admin)->assertStatus(422);
    }

    public function test_old_entries_are_deleted_after_twelve_months(): void
    {
        $old = DB::table('activity_log')->insertGetId(['action' => 'test.old', 'created_at' => now()->subMonths(13)]);
        $recent = DB::table('activity_log')->insertGetId(['action' => 'test.recent', 'created_at' => now()->subMonths(11)]);

        $this->artisan('activity:prune')->assertSuccessful();

        $this->assertFalse(DB::table('activity_log')->where('id', $old)->exists());
        $this->assertTrue(DB::table('activity_log')->where('id', $recent)->exists());
    }
}

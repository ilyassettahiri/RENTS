<?php

namespace Tests\Feature\Rents;

use App\Mail\VerificationReminderMail;
use App\Models\Onlinestore;
use App\Support\SubscriptionSettings;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/** verification:remind: reminders to companies that haven't finished their verification. */
class VerificationReminderTest extends RentsTestCase
{
    private function newCompany(int $daysAgo, array $store = []): Onlinestore
    {
        $seller = $this->makeUser('seller');
        return $this->makeStore($seller, array_merge(['admin_status' => Onlinestore::PENDING, 'approved_at' => null, 'email' => 'remind-' . uniqid() . '@test.local',
            'created_at' => now()->subDays($daysAgo)], $store));
    }

    private function sentTo(Onlinestore $store): int
    {
        return DB::table('activity_log')->where('action', 'verification.reminder_sent')->where('store_id', $store->id)->count();
    }

    public function test_the_three_reminders_follow_the_schedule_and_then_stop(): void
    {
        Mail::fake();
        $store = $this->newCompany(1);

        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(0, $this->sentTo($store), 'too early (day 1)');

        $this->travel(2)->days();
        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(1, $this->sentTo($store), 'day 3: first reminder');
        Mail::assertQueued(VerificationReminderMail::class, fn ($m) => $m->hasTo($store->email) && in_array('Extrait du registre de commerce (Modèle J, moins de 3 mois)', $m->missing, true));

        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(1, $this->sentTo($store), 'not twice the same day');

        $this->travel(3)->days();
        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(2, $this->sentTo($store), 'day 6: second');

        $this->travel(6)->days();
        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(3, $this->sentTo($store), 'day 12: third');

        $this->travel(30)->days();
        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(3, $this->sentTo($store), 'never more than 3');
    }

    public function test_nobody_waiting_for_review_verified_or_exempt_gets_one(): void
    {
        Mail::fake();
        $submitted = $this->newCompany(20);
        $this->makeVerified($submitted); // verified
        $owner = $this->makeStore($this->makeUser('seller'), ['subscription_status' => Onlinestore::FREE, 'subscription_ends_at' => null, 'created_at' => now()->subDays(20)]);
        $waiting = $this->newCompany(20);
        DB::table('store_business')->insert(['onlinestore_id' => $waiting->id, 'legal_name' => 'W SARL', 'legal_form' => 'SARL', 'rc_number' => '1', 'manager_name' => 'M',
            'submitted_at' => now()->subDays(15), 'created_at' => now()->subDays(15), 'updated_at' => now()->subDays(15)]);
        DB::table('onlinestores')->where('id', $waiting->id)->update(['legal_document' => '001234567000089', 'patente_number' => '1', 'cin_passport' => 'A1']);
        foreach (['rc', 'ice', 'tp', 'manager_id'] as $t) {
            DB::table('store_documents')->insert(['onlinestore_id' => $waiting->id, 'type' => $t, 'path' => "x/$t", 'status' => 'pending', 'created_at' => now()->subDays(15), 'updated_at' => now()->subDays(15)]);
        }

        $this->artisan('verification:remind')->assertSuccessful();

        $this->assertSame(0, $this->sentTo($submitted));
        $this->assertSame(0, $this->sentTo($owner));
        $this->assertSame(0, $this->sentTo($waiting), 'sent and waiting for rents.ma: no reminder');
    }

    public function test_a_refused_document_and_approved_partners_without_documents_are_reminded(): void
    {
        Mail::fake();
        $refused = $this->newCompany(30);
        DB::table('store_documents')->insert(['onlinestore_id' => $refused->id, 'type' => 'rc', 'path' => 'x/rc', 'status' => 'rejected', 'rejection_reason' => 'Old',
            'created_at' => now()->subDays(8), 'updated_at' => now()->subDays(8)]);
        $legacy = $this->makeStore($this->makeUser('seller'), ['email' => 'legacy-' . uniqid() . '@test.local', 'created_at' => now()->subDays(60)]); // approved before verification existed

        $this->artisan('verification:remind')->assertSuccessful();

        Mail::assertQueued(VerificationReminderMail::class, fn ($m) => $m->hasTo($refused->email) && $m->state === 'changes_requested'
            && collect($m->missing)->contains(fn ($x) => str_contains($x, 'à remplacer')));
        Mail::assertQueued(VerificationReminderMail::class, fn ($m) => $m->hasTo($legacy->email) && str_contains($m->render(), 'accounts.rents.ma/store/verification'));
    }

    public function test_switched_off_in_settings(): void
    {
        Mail::fake();
        $store = $this->newCompany(10);
        SubscriptionSettings::get()->save(['verification_reminders' => false], null);
        $this->artisan('verification:remind')->assertSuccessful();
        $this->assertSame(0, $this->sentTo($store));
        Mail::assertNothingQueued();
    }
}

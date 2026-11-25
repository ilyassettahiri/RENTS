<?php

namespace Tests\Feature\Rents;

use App\Mail\CompanyMessageMail;
use Illuminate\Support\Facades\Mail;

/** POST admin/stores/{id}/message: the rents.ma team writes to a company from the admin dashboard. */
class CompanyMessageTest extends RentsTestCase
{
    public function test_only_super_admins_can_write_to_a_company(): void
    {
        Mail::fake();
        $store = $this->makeStore($this->makeUser('seller'));
        $body = ['subject' => 'Hello', 'message' => 'Test'];

        $this->api('POST', "admin/stores/{$store->id}/message", $body)->assertUnauthorized();
        $this->api('POST', "admin/stores/{$store->id}/message", $body, $this->makeUser('seller'))->assertForbidden();
        Mail::assertNothingQueued();
        Mail::assertNothingSent();
    }

    public function test_the_message_goes_to_the_store_email_without_html(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'), ['email' => 'store-message-test@test.local']);

        $this->api('POST', "admin/stores/{$store->id}/message", [
            'subject' => 'Missing <b>patente</b>',
            'message' => "Hello,\n<script>alert(1)</script>Please send your patente number.",
            'lang' => 'en',
        ], $admin)->assertOk()->assertJsonPath('data.attributes.sent_to', 'store-message-test@test.local');

        Mail::assertQueued(CompanyMessageMail::class, function (CompanyMessageMail $mail) {
            $html = $mail->render();
            return $mail->hasTo('store-message-test@test.local')
                && $mail->messageSubject === 'Missing patente'
                && !str_contains($mail->messageText, '<script>')
                && str_contains($html, 'Please send your patente number.')
                && str_contains($html, 'Hello,<br')
                && str_contains($html, 'You can reply to this email.');
        });
    }

    public function test_falls_back_to_the_owner_email_and_their_language(): void
    {
        Mail::fake();
        $owner = $this->makeUser('seller', ['email' => 'owner-message-test@test.local']);
        $store = $this->makeStore($owner, ['email' => null]);

        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => 'Bonjour', 'message' => 'Un message'], $this->makeUser('super-admin'))->assertOk();

        Mail::assertQueued(CompanyMessageMail::class, fn ($mail) => $mail->hasTo('owner-message-test@test.local') && $mail->lang === ($owner->sellerLocale() === 'en' ? 'en' : 'fr'));
    }

    public function test_empty_or_too_long_messages_are_refused(): void
    {
        Mail::fake();
        $admin = $this->makeUser('super-admin');
        $store = $this->makeStore($this->makeUser('seller'));

        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => '', 'message' => 'x'], $admin)->assertStatus(422);
        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => 'x', 'message' => '<p></p>'], $admin)->assertStatus(422);
        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => 'x', 'message' => str_repeat('a', 5001)], $admin)->assertStatus(422);
        $this->api('POST', "admin/stores/{$store->id}/message", ['subject' => 'x', 'message' => 'y', 'lang' => 'de'], $admin)->assertStatus(422);
        $this->api('POST', 'admin/stores/999999999/message', ['subject' => 'x', 'message' => 'y'], $admin)->assertNotFound();
        Mail::assertNothingQueued();
    }
}

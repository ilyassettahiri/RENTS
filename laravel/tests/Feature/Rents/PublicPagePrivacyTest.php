<?php

namespace Tests\Feature\Rents;

/**
 * Public store, tour and service pages must not expose the owner's private data. They used to
 * return the whole store / listing record (with the owner's account and store loaded): CIN or
 * passport number, patente, rejection reason, account email and phone, account and status fields.
 */
class PublicPagePrivacyTest extends RentsTestCase
{
    private const SECRETS = ['PRIVCIN123', 'PRIVPAT456', 'PRIVREASON789', 'privacy-owner@test.local', '+212688877766'];

    public function test_public_pages_do_not_expose_private_data(): void
    {
        $owner = $this->makeUser('seller', ['email' => 'privacy-owner@test.local', 'phone_number' => '+212688877766']);
        $store = $this->makeStore($owner, ['cin_passport' => 'PRIVCIN123', 'patente_number' => 'PRIVPAT456', 'rejection_reason' => 'PRIVREASON789']);
        $tour = $this->makeListing($store, ['category' => 'tours', 'url' => 'privacy-tour-' . uniqid()]);
        $service = $this->makeListing($store, ['category' => 'services', 'url' => 'privacy-service-' . uniqid()]);

        foreach (["stores/{$store->url}" => 'stores', "tours/{$tour->url}" => 'tours', "services/{$service->url}" => 'services'] as $uri => $type) {
            $res = $this->api('GET', $uri)->assertOk();
            $body = $res->getContent();
            foreach (self::SECRETS as $secret) {
                $this->assertStringNotContainsString($secret, $body, "$uri must not expose $secret");
            }
            foreach (['"cin_passport"', '"patente_number"', '"rejection_reason"', '"admin_status"', '"subscription_status"', '"password"'] as $field) {
                $this->assertStringNotContainsString($field, $body, "$uri must not contain $field");
            }
            $this->assertSame($type, $res->json('data.type'));
        }
    }

    public function test_the_pages_still_show_their_public_content(): void
    {
        $store = $this->makeStore($this->makeUser('seller'), ['name' => 'Privacy Public Store']);
        $tour = $this->makeListing($store, ['category' => 'tours', 'url' => 'privacy-tour-ok-' . uniqid(), 'title' => 'Privacy Public Tour']);

        $this->api('GET', "stores/{$store->url}")->assertOk()->assertJsonPath('data.attributes.name', 'Privacy Public Store');
        $this->api('GET', "tours/{$tour->url}")->assertOk()->assertJsonPath('data.attributes.title', 'Privacy Public Tour');
    }
}

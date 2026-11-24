<?php

namespace Tests\Feature\Rents;

use Illuminate\Support\Facades\DB;

/**
 * Endpoints that used to answer 500 on every call (a plain route whose function required a
 * JSON:API route object), plus a guard so the mistake can't come back unnoticed.
 */
class EndpointHealthTest extends RentsTestCase
{
    public function test_public_list_endpoints_answer(): void
    {
        foreach (['business', 'service', 'tour', 'activitie'] as $uri) {
            $this->api('GET', $uri)->assertOk()->assertJsonStructure(['data']);
        }
    }

    public function test_the_chat_list_answers_with_a_list(): void
    {
        $customer = $this->makeUser('customer');
        $seller = $this->makeUser('seller');

        $this->api('GET', 'chat/conversations', [], $customer)->assertOk()->assertExactJson(['data' => []]);

        $conversation = DB::table('conversations')->insertGetId([
            'sender_id' => $customer->id, 'receiver_id' => $seller->id, 'seller_id' => $seller->id,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('messages')->insert([
            'conversation_id' => $conversation, 'sender_id' => $customer->id, 'receiver_id' => $seller->id,
            'body' => 'Is the scooter free tomorrow?', 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->api('GET', 'chat/conversations', [], $customer)->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.attributes.messages.0.body', 'Is the scooter free tomorrow?');
        $this->api('GET', 'chat/conversations', [], $seller)->assertOk()
            ->assertJsonPath('data.0.attributes.unreadCount', 1);
    }

    public function test_no_plain_route_requires_a_json_api_request(): void
    {
        $problems = [];
        foreach (app('router')->getRoutes() as $route) {
            if (str_starts_with((string) $route->getName(), 'v2.')) {
                continue; // JSON:API routes provide those arguments
            }
            $action = $route->getAction('uses');
            if (!is_string($action) || !str_contains($action, '@')) {
                continue;
            }
            [$class, $method] = explode('@', $action);
            if (!method_exists($class, $method)) {
                $problems[] = "{$route->uri()} -> missing method $action";
                continue;
            }
            foreach ((new \ReflectionMethod($class, $method))->getParameters() as $parameter) {
                $type = (string) $parameter->getType();
                if (!$parameter->isOptional() && (str_contains($type, 'LaravelJsonApi\\Contracts\\Routing\\Route') || str_contains($type, 'LaravelJsonApi\\Contracts\\Store\\Store'))) {
                    $problems[] = "{$route->uri()} -> " . class_basename($class) . "@$method";
                }
            }
        }

        $this->assertSame([], $problems, 'These plain routes would answer 500 on every call');
    }
}

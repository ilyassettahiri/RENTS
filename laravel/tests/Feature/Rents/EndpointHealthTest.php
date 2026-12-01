<?php

namespace Tests\Feature\Rents;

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

    // The chat list test was removed on 2026-12-01: chat is switched off for launch (see
    // TemplateEndpointsTest::test_chat_endpoints_are_switched_off). Bring it back with the chat.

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

<?php

namespace Tests\Feature\Rents;

use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Support\Facades\Log;
use LaravelJsonApi\Core\Document\Error;
use LaravelJsonApi\Core\Exceptions\JsonApiException;

/**
 * Visitors' mistakes answered with a JSON:API 4xx (bad request, invalid form...) are not logged as
 * server errors: they filled laravel.log, with the user id, and the morning summary's error count.
 * JSON:API 5xx and other errors are still logged.
 */
class ExceptionReportingTest extends RentsTestCase
{
    public function test_jsonapi_4xx_are_not_reported_but_5xx_and_other_errors_are(): void
    {
        $handler = app(ExceptionHandler::class);

        foreach ([400, 401, 403, 404, 409, 422, 429] as $status) {
            $this->assertFalse($handler->shouldReport(JsonApiException::make(Error::make()->setStatus($status))), "JSON:API {$status}");
        }
        $this->assertTrue($handler->shouldReport(JsonApiException::make(Error::make()->setStatus(500))));
        $this->assertTrue($handler->shouldReport(new \RuntimeException('Unable to write file')));
    }

    public function test_a_bad_jsonapi_request_writes_nothing_to_the_log(): void
    {
        // the kind of request the log was full of: a field the API doesn't accept (JSON:API 400/422)
        $admin = $this->makeUser('super-admin');
        $role = $admin->roles()->first();
        Log::spy();

        $this->api('PATCH', "roles/{$role->id}", ['data' => [
            'type' => 'roles', 'id' => (string) $role->id, 'attributes' => ['not_a_field' => 'x'],
        ]], $admin, true)->assertStatus(400)->assertJsonPath('errors.0.status', '400');

        Log::shouldNotHaveReceived('error');
    }
}

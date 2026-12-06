<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use LaravelJsonApi\Core\Exceptions\JsonApiException;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * A list of exception types with their corresponding custom log levels.
     *
     * @var array<class-string<\Throwable>, \Psr\Log\LogLevel::*>
     */
    protected $levels = [
        //
    ];

    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<\Throwable>>
     */
    protected $dontReport = [
        //
    ];

    /**
     * A list of the inputs that are never flashed for validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     *
     * @return void
     */
    public function register()
    {
        $this->renderable(
            \LaravelJsonApi\Exceptions\ExceptionParser::make()->renderable()
        );
    }

    /**
     * A visitor's mistake answered with a JSON:API 4xx (bad request, invalid form...) is not a
     * server problem: it isn't logged. JSON:API 5xx errors still are. (Until 2026-12-05 the list
     * above named the old package's class, Neomerx\JsonApi\..., which isn't installed, so every
     * 400/422 was logged as an error, with the user id.)
     *
     * An override, not dontReportWhen(): the server's Laravel (11.7) doesn't have that method, and
     * calling it in register() stopped the scheduler and the queue on 2026-12-05. report() and
     * shouldReport() both ask this method, in Laravel 11 and 12.
     *
     * @param  \Throwable  $e
     * @return bool
     */
    protected function shouldntReport(Throwable $e)
    {
        if ($e instanceof JsonApiException && $e->is4xx()) {
            return true;
        }

        return parent::shouldntReport($e);
    }
}

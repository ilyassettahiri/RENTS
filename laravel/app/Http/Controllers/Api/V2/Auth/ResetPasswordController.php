<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Requests\Api\V2\Auth\ResetPasswordRequest;
use App\Mail\PasswordResetSuccess;
use Illuminate\Support\Facades\Mail;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use LaravelJsonApi\Core\Document\Error;
use Throwable;

class ResetPasswordController extends JsonApiController
{
    /**
     * Handle the incoming request.
     * We overwrite this method to enable correct json:api response
     *
     * @param ResetPasswordRequest $request
     * @return \Illuminate\Http\JsonResponse|mixed
     */
    public function __invoke(ResetPasswordRequest $request)
    {
        try {
            // Attempt to reset the user's password using standard Laravel token verification.
            $response = Password::reset(
                $request->only('email', 'password', 'password_confirmation', 'token'),
                function ($user, $password) {
                    $this->resetPassword($user, $password);

                    // Send success confirmation email
                    Mail::to($user->email)->send(new PasswordResetSuccess($user));
                }
            );

            // Handle standard JSON:API formatting based on the recovery token validation response
            switch ($response) {
                case Password::PASSWORD_RESET:
                    return response()->json([], 204);

                case Password::INVALID_USER:
                    return Error::fromArray([
                        'title' => 'Bad Request',
                        'detail' => trans($response),
                        'status' => '400',
                        'source' => [
                            'pointer' => '/data/attributes/email'
                        ],
                        'meta' => [
                            'failed' => [
                                'rule' => 'exists'
                            ]
                        ]
                    ]);

                case Password::INVALID_TOKEN:
                    return Error::fromArray([
                        'title' => 'Bad Request',
                        'detail' => trans($response),
                        'status' => '400',
                        'source' => [
                            'pointer' => '/data/attributes/token'
                        ],
                        'meta' => [
                            'failed' => [
                                'rule' => 'token'
                            ],
                        ]
                    ]);
            }
        } catch (Throwable $e) {
            return $this->reply()->errors([
                Error::fromArray([
                    'title' => 'Bad Request',
                    'detail' => $e->getMessage(),
                    'status' => '400',
                ])
            ]);
        }
    }

    /**
     * Reset the given user's password.
     * We overwrite this method since we are stateless so the login and remember token
     * are no longer needed after password reset.
     *
     * @param \Illuminate\Contracts\Auth\CanResetPassword|\App\Models\User $user
     * @param string $password
     * @return void
     */
    protected function resetPassword($user, $password)
    {
        $user->password = $password;

        // Sanctum security step: Revoke all existing application tokens
        // across devices so the user is forced to sign in cleanly with the new password.
        $user->tokens()->delete();

        $user->save();

        event(new PasswordReset($user));
    }
}

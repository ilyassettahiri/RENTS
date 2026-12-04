<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller; // Switched to standard Controller
use App\Http\Requests\Api\V2\Auth\ResetPasswordRequest;
use App\Mail\PasswordResetSuccess;
use Illuminate\Support\Facades\Mail;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Password;
use Illuminate\Http\JsonResponse; // Switched to native JSON response
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class ResetPasswordController extends Controller
{
    /**
     * Handle the incoming request.
     *
     * @param ResetPasswordRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function __invoke(ResetPasswordRequest $request): JsonResponse
    {
        try {
            // Attempt to reset the user's password using standard Laravel token verification.
            $status = Password::reset(
                $request->only('email', 'password', 'password_confirmation', 'token'),
                function ($user, $password) {
                    $this->resetPassword($user, $password);

                    // Confirmation email. The new password is already saved: a mail failure made the
                    // customer believe the reset had failed (and left the link usable).
                    try {
                        Mail::to($user->email)->send(new PasswordResetSuccess($user));
                    } catch (Throwable $mailError) {
                        report($mailError);
                    }
                }
            );

            // Respond using standard, clean key-value structures for your React application
            if ($status === Password::PASSWORD_RESET) {
                return response()->json([
                    'message' => trans($status)
                ], Response::HTTP_OK);
            }

            // If it failed (e.g. invalid user or token), return a 400 Bad Request
            return response()->json([
                'message' => trans($status)
            ], Response::HTTP_BAD_REQUEST);

        } catch (Throwable $e) {
            // Details in the server log only (they were sent to the visitor).
            report($e);

            return response()->json([
                'message' => __('Your password could not be changed. Please try again in a few minutes.'),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Reset the given user's password.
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

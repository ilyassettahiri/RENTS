<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller; // Switched to standard base Controller
use App\Http\Requests\Api\V2\Auth\ForgotPasswordRequest;
use Illuminate\Support\Facades\Password;
use Illuminate\Http\JsonResponse; // Switched to native JSON response
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class ForgotPasswordController extends Controller
{
   /**
     * Handle the incoming password reset link request.
     *
     * @param ForgotPasswordRequest $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function __invoke(ForgotPasswordRequest $request): JsonResponse
    {
        try {
            // Request the default framework password broker to generate and mail the verification hash
            $status = Password::sendResetLink(
                $request->only('email')
            );

            // If the reset link was successfully generated and mailed
            if ($status === Password::RESET_LINK_SENT) {
                return response()->json([
                    'message' => trans($status)
                ], Response::HTTP_OK);
            }

            // If the user was not found or is invalid (Return standard 400 Bad Request)
            return response()->json([
                'message' => trans($status)
            ], Response::HTTP_BAD_REQUEST);

        } catch (Throwable $ex) {
            // The error text (mail server address, connection details...) stays in the server log:
            // it was sent to the visitor.
            report($ex);

            return response()->json([
                'message' => __('The email could not be sent. Please try again in a few minutes.'),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Auth\Events\Verified;

class EmailVerificationController extends Controller
{
    /**
     * Fulfill the email verification request statelessly.
     */

    public function verify(Request $request, $id, $hash)
    {
        $user = User::findOrFail($id);

        if (! hash_equals((string) $hash, sha1($user->getEmailForVerification()))) {
            abort(403, 'Invalid or expired verification link.');
        }


        $isSeller = $user->hasRole('seller');

        // Customers went to the English home page whatever their language
        $targetUrl = $isSeller
            ? 'https://accounts.rents.ma/dashboard'
            : 'https://rents.ma/' . $user->preferredLocale();

        // 2. Process verification status and redirect
        if ($user->hasVerifiedEmail()) {
            return redirect($targetUrl . '?verified=already');
        }

        if ($user->markEmailAsVerified()) {
            event(new Verified($user));
        }

        return redirect($targetUrl . '?verified=true');
    }

    /**
     * Resend the email verification notification.
     */
    public function resend(Request $request)
    {
        // Already verified: don't send another email (the dashboard page then refreshes the status).
        if ($request->user()->hasVerifiedEmail()) {
            return response()->json(['message' => 'Email already verified.', 'verified' => true]);
        }

        $request->user()->sendEmailVerificationNotification();

        return response()->json(['message' => 'Verification link sent!']);
    }
}

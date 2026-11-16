<?php

namespace App\Http\Controllers\Api\V2\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

/**
 * The logged-in user's sessions (Sanctum login tokens), for the dashboard's Settings > Sessions.
 * That section used to show fixed template data ("Bucharest 68.133.163.201", "Safari on iPhone").
 *
 *   GET    my-sessions                    list, newest activity first
 *   DELETE my-sessions/{id}               sign out one other device
 *   POST   my-sessions/sign-out-others    sign out every device except this one
 */
class SessionController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $currentId = optional($user->currentAccessToken())->id;

        $sessions = $user->tokens()
            ->orderByRaw('COALESCE(last_used_at, created_at) DESC')
            ->limit(50)
            ->get()
            ->map(fn ($token) => [
                'id' => $token->id,
                // Tokens created before this change were all named "auth_token"
                'device' => $token->name === 'auth_token' ? null : $token->name,
                'created_at' => optional($token->created_at)->toIso8601String(),
                'last_used_at' => optional($token->last_used_at)->toIso8601String(),
                'current' => $token->id === $currentId,
            ]);

        return response()->json(['data' => $sessions]);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        if ((int) $id === (int) optional($user->currentAccessToken())->id) {
            return response()->json(['message' => 'Use "Log out" to end this session.'], 422);
        }

        // Only the user's own tokens
        $deleted = $user->tokens()->whereKey($id)->delete();

        return $deleted
            ? response()->json(['message' => 'Signed out.'])
            : response()->json(['message' => 'Session not found.'], 404);
    }

    public function destroyOthers(Request $request)
    {
        $user = $request->user();
        $currentId = optional($user->currentAccessToken())->id;
        $count = $user->tokens()->where('id', '!=', $currentId)->delete();

        return response()->json(['message' => 'Signed out of other devices.', 'count' => $count]);
    }
}

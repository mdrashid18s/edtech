<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Runs after auth:sanctum on every protected route:
 *  - the token must have been issued for the portal that is calling now
 *    (a stolen student token is useless against the admin panel and v.v.);
 *  - the token's role ability must still match the user's role;
 *  - suspended users are signed out immediately.
 */
class EnsureValidSession
{
    public function handle(Request $request, Closure $next): Response
    {
        /** @var User $user */
        $user = $request->user();
        $token = $user?->currentAccessToken();
        $portal = $request->attributes->get('portal');

        if (! $token || ! $portal || $token->name !== $portal->value || $token->cant($user->role->ability())) {
            return response()->json(['message' => 'Unauthenticated.', 'code' => 'invalid_session'], 401);
        }

        if (! $user->isActive()) {
            $user->tokens()->delete();

            return response()->json(['message' => 'Your account is suspended.', 'code' => 'account_suspended'], 403);
        }

        return $next($request);
    }
}

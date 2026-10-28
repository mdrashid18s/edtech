<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Route-level role gate: `->middleware('role:teacher')`.
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();
        $required = UserRole::from($role);

        if (! $user || $user->role !== $required || $user->currentAccessToken()?->cant($required->ability())) {
            return response()->json(['message' => 'You are not allowed to perform this action.', 'code' => 'forbidden'], 403);
        }

        return $next($request);
    }
}

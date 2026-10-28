<?php

namespace App\Http\Middleware;

use App\Enums\Portal;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Only our two Next.js servers may call the API. Each sends its own secret
 * key in X-Client-Key; the key also identifies the portal (frontend/backend).
 * Browsers, scripts and scanners hitting the API directly get a 401.
 */
class VerifyClientKey
{
    public function handle(Request $request, Closure $next): Response
    {
        $provided = (string) $request->header('X-Client-Key', '');
        $portal = null;

        foreach (config('edutech.clients') as $name => $key) {
            // hash_equals: constant time, no timing side channel on the key.
            if (is_string($key) && strlen($key) >= 32 && hash_equals($key, $provided)) {
                $portal = Portal::from($name);
                break;
            }
        }

        if (! $portal) {
            return response()->json(['message' => 'Unauthorized client.', 'code' => 'invalid_client'], 401);
        }

        $request->attributes->set('portal', $portal);

        return $next($request);
    }
}

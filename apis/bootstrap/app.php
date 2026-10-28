<?php

use App\Exceptions\BusinessException;
use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\EnsureValidSession;
use App\Http\Middleware\ForceJsonResponse;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\VerifyClientKey;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Only the Next.js servers (listed in TRUSTED_PROXIES) may supply the real client IP.
        $middleware->trustProxies(
            at: array_filter(explode(',', (string) env('TRUSTED_PROXIES', '127.0.0.1,::1'))),
            headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO,
        );

        $middleware->append(SecurityHeaders::class);
        $middleware->prependToGroup('api', ForceJsonResponse::class);

        $middleware->alias([
            'client' => VerifyClientKey::class,
            'session.valid' => EnsureValidSession::class,
            'role' => EnsureRole::class,
        ]);

        // Pure token API: never redirect unauthenticated requests to a login page.
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontReport([BusinessException::class]);
        $exceptions->shouldRenderJsonWhen(fn () => true);

        /*
         * Uniform, minimal error bodies. Model names, SQL and stack traces
         * never reach the client (information disclosure).
         */
        $exceptions->render(function (Throwable $e, Request $request) {
            $json = fn (string $message, string $code, int $status, array $extra = []) => response()->json(['message' => $message, 'code' => $code, ...$extra], $status);

            return match (true) {
                $e instanceof BusinessException => $e->render(),
                $e instanceof ValidationException => $json($e->getMessage(), 'validation_failed', $e->status, ['errors' => $e->errors()]),
                $e instanceof AuthenticationException => $json('Unauthenticated.', 'unauthenticated', 401),
                $e instanceof AuthorizationException => $json('You are not allowed to perform this action.', 'forbidden', 403),
                $e instanceof ModelNotFoundException, $e instanceof NotFoundHttpException => $json('Resource not found.', 'not_found', 404),
                $e instanceof ThrottleRequestsException => $json('Too many requests. Please slow down.', 'too_many_requests', 429, ['retry_after' => (int) ($e->getHeaders()['Retry-After'] ?? 60)])->withHeaders($e->getHeaders()),
                $e instanceof HttpExceptionInterface => $json($e->getStatusCode() >= 500 ? 'Server error.' : ($e->getMessage() ?: 'Request error.'), 'http_error', $e->getStatusCode()),
                config('app.debug') => null, // let Laravel show details locally
                default => $json('Something went wrong. Please try again.', 'server_error', 500),
            };
        });
    })->create();

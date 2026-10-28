<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        return $this->session($this->auth->register($request->validated(), $request->portal(), $request->ip()), 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        return $this->session($this->auth->login($request->validated('email'), $request->validated('password'), $request->portal(), $request->ip()));
    }

    public function me(Request $request): UserResource
    {
        return new UserResource($request->user()->load('profile'));
    }

    public function logout(Request $request): JsonResponse
    {
        $this->auth->logout($request->user());

        return response()->json(['message' => 'Signed out.']);
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $this->auth->logoutEverywhere($request->user());

        return response()->json(['message' => 'Signed out from all devices.']);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $this->auth->sendResetLink($request->validated('email'));

        return response()->json(['message' => 'If an account exists for that email, a reset link has been sent.']);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $this->auth->resetPassword($request->validated());

        return response()->json(['message' => 'Your password has been reset. Please sign in.']);
    }

    private function session(array $session, int $status = 200): JsonResponse
    {
        return response()->json([
            'user' => new UserResource($session['user']),
            'token' => $session['token'],
            'expires_at' => $session['expires_at'],
        ], $status);
    }
}

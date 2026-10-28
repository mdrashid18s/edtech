<?php

namespace App\Services;

use App\Enums\Portal;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Exceptions\BusinessException;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Registration, login, logout and password flows for BOTH portals.
 * The portal decides which role may sign in, so the same code serves the
 * student website and the teacher admin panel.
 */
class AuthService
{
    public function __construct(private readonly AuditService $audit) {}

    /** Public registration always creates a student — role is never taken from input. */
    public function register(array $data, Portal $portal, string $ip): array
    {
        if ($portal !== Portal::Frontend) {
            throw BusinessException::make('registration_closed', 'Registration is not available here.', 403);
        }

        $user = DB::transaction(function () use ($data) {
            $user = new User([
                'name' => $data['name'],
                'email' => Str::lower($data['email']),
                'phone' => $data['phone'] ?? null,
                'password' => $data['password'],
            ]);
            $user->forceFill([
                'role' => UserRole::Student,
                'status' => UserStatus::Active,
                'password_changed_at' => now(),
            ])->save();
            $user->profile()->create();

            return $user;
        });

        $this->audit->log('auth.registered', $user, user: $user);

        return $this->issueToken($user, $portal, $ip);
    }

    public function login(string $email, string $password, Portal $portal, string $ip): array
    {
        $email = Str::lower(trim($email));
        $key = $this->throttleKey($email, $ip);

        if (RateLimiter::tooManyAttempts($key, config('edutech.auth.max_attempts_per_identity'))) {
            $this->audit->log('auth.locked_out', meta: ['email' => $email]);
            $minutes = (int) ceil(RateLimiter::availableIn($key) / 60);

            throw ValidationException::withMessages([
                'email' => "Too many sign-in attempts. Try again in {$minutes} minute(s).",
            ])->status(429);
        }

        $user = User::query()->where('email', $email)->first();

        /*
         * Always run a hash check, even for unknown emails, so response time
         * does not reveal which accounts exist (user enumeration).
         */
        $valid = Hash::check($password, $user?->password ?? $this->dummyHash());

        if (! $user || ! $valid || $user->role !== $portal->allowedRole()) {
            RateLimiter::hit($key, config('edutech.auth.lockout_seconds'));
            $this->audit->log('auth.failed', $user, ['email' => $email]);

            // One generic message for every failure reason.
            throw ValidationException::withMessages(['email' => 'These credentials do not match our records.']);
        }

        if (! $user->isActive()) {
            $this->audit->log('auth.blocked_suspended', $user, user: $user);
            throw BusinessException::make('account_suspended', 'Your account is suspended. Please contact support.', 403);
        }

        RateLimiter::clear($key);

        if (Hash::needsRehash($user->password)) {
            $user->forceFill(['password' => $password])->save();
        }

        return $this->issueToken($user, $portal, $ip);
    }

    public function logout(User $user): void
    {
        $user->currentAccessToken()?->delete();
        $this->audit->log('auth.logout', $user);
    }

    public function logoutEverywhere(User $user): void
    {
        $user->tokens()->delete();
        $this->audit->log('auth.logout_all', $user);
    }

    public function changePassword(User $user, string $current, string $new): array
    {
        if (! Hash::check($current, $user->password)) {
            throw ValidationException::withMessages(['current_password' => 'The current password is incorrect.']);
        }

        $user->forceFill(['password' => $new, 'password_changed_at' => now()])->save();

        // Kill every session, then hand back a fresh token for this device only.
        $portal = Portal::from($user->currentAccessToken()->name);
        $user->tokens()->delete();
        $this->audit->log('auth.password_changed', $user);

        return $this->issueToken($user, $portal, request()->ip());
    }

    /** Always reports success, whether or not the email exists (no enumeration). */
    public function sendResetLink(string $email): void
    {
        $status = Password::broker()->sendResetLink(['email' => Str::lower($email)]);
        $this->audit->log('auth.reset_requested', meta: ['email' => Str::lower($email), 'status' => $status]);
    }

    public function resetPassword(array $data): void
    {
        $status = Password::broker()->reset(
            [
                'email' => Str::lower($data['email']),
                'token' => $data['token'],
                'password' => $data['password'],
                'password_confirmation' => $data['password_confirmation'],
            ],
            function (User $user, string $password) {
                $user->forceFill(['password' => $password, 'password_changed_at' => now()])->save();
                $user->tokens()->delete();
                event(new PasswordReset($user));
                $this->audit->log('auth.password_reset', $user, user: $user);
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => __($status)]);
        }
    }

    /** @return array{user: User, token: string, expires_at: string} */
    private function issueToken(User $user, Portal $portal, string $ip): array
    {
        $expiresAt = now()->addMinutes($portal->tokenTtlMinutes());

        // Token name = portal; ability = role. Both are re-checked on every request.
        $token = $user->createToken($portal->value, [$user->role->ability()], $expiresAt);

        $user->forceFill(['last_login_at' => now(), 'last_login_ip' => $ip])->saveQuietly();
        $this->audit->log('auth.login', $user, user: $user);

        return [
            'user' => $user->load('profile'),
            'token' => $token->plainTextToken,
            'expires_at' => $expiresAt->toIso8601String(),
        ];
    }

    private function throttleKey(string $email, string $ip): string
    {
        return 'login:'.sha1($email.'|'.$ip);
    }

    private function dummyHash(): string
    {
        static $hash;

        return $hash ??= Hash::make(Str::random(32));
    }
}

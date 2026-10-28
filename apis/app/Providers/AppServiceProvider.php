<?php

namespace App\Providers;

use App\Models\User;
use App\Services\Payment\PaymentGateway;
use App\Services\Payment\PaymentManager;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PaymentGateway::class, fn () => PaymentManager::make());
    }

    public function boot(): void
    {
        $this->configureModels();
        $this->configurePasswords();
        $this->configureRateLimits();
        $this->configurePasswordResetLinks();
    }

    private function configureModels(): void
    {
        // Fail loudly in development on lazy loading (N+1), silently discarded
        // attributes and missing attributes; harmless in production.
        Model::shouldBeStrict(! $this->app->isProduction());

        // Destructive artisan commands (migrate:fresh, db:wipe…) are blocked in production.
        DB::prohibitDestructiveCommands($this->app->isProduction());
    }

    private function configurePasswords(): void
    {
        Password::defaults(function () {
            $rule = Password::min(8)->max(128)->letters()->mixedCase()->numbers()->symbols();

            return config('edutech.auth.check_pwned_passwords') ? $rule->uncompromised() : $rule;
        });
    }

    /**
     * Rate limits per endpoint family. Keys combine user / IP / e-mail so one
     * attacker can't lock out a victim and one IP can't spray many accounts.
     */
    private function configureRateLimits(): void
    {
        $ip = fn (Request $r) => $r->ip();
        $userOrIp = fn (Request $r) => $r->user()?->getKey() ?: $r->ip();

        RateLimiter::for('login', fn (Request $r) => [
            Limit::perMinute(20)->by('login-ip:'.$ip($r)),
            Limit::perHour(30)->by('login-email:'.sha1(Str::lower((string) $r->input('email')))),
        ]);
        RateLimiter::for('register', fn (Request $r) => Limit::perHour(10)->by('register:'.$ip($r)));
        RateLimiter::for('password-reset', fn (Request $r) => [
            Limit::perMinutes(15, 5)->by('reset-ip:'.$ip($r)),
            Limit::perHour(3)->by('reset-email:'.sha1(Str::lower((string) $r->input('email')))),
        ]);
        RateLimiter::for('password-change', fn (Request $r) => Limit::perMinutes(15, 5)->by('pw:'.$userOrIp($r)));
        RateLimiter::for('bookings', fn (Request $r) => Limit::perMinute(10)->by('book:'.$userOrIp($r)));
        RateLimiter::for('payments', fn (Request $r) => Limit::perMinute(20)->by('pay:'.$userOrIp($r)));
        RateLimiter::for('uploads', fn (Request $r) => Limit::perMinute(10)->by('upload:'.$userOrIp($r)));
        RateLimiter::for('webhooks', fn (Request $r) => Limit::perMinute(300)->by('hook:'.$ip($r)));
        RateLimiter::for('api', fn (Request $r) => Limit::perMinute(180)->by('api:'.$userOrIp($r)));
    }

    /** Reset links open the portal the user signs in to, never the API host. */
    private function configurePasswordResetLinks(): void
    {
        ResetPassword::createUrlUsing(function (User $user, string $token) {
            $base = $user->isTeacher() ? config('edutech.backend_url') : config('edutech.frontend_url');

            return $base.'/reset-password?'.http_build_query(['token' => $token, 'email' => $user->email]);
        });
    }
}

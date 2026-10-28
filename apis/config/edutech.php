<?php

/*
|--------------------------------------------------------------------------
| EduTech domain configuration
|--------------------------------------------------------------------------
| Every tunable business / security value lives here so it can be changed
| through the environment without touching code.
*/

return [

    /*
    | Server-to-server client keys. Only the two Next.js servers (frontend and
    | backend admin panel) know these. Each key also tells the API which
    | portal is calling, so a student token can never be minted from the
    | admin panel and vice-versa.
    */
    'clients' => [
        'frontend' => env('CLIENT_KEY_FRONTEND'),
        'backend' => env('CLIENT_KEY_BACKEND'),
    ],

    // Which role is allowed to sign in through which portal.
    'portal_roles' => [
        'frontend' => 'student',
        'backend' => 'teacher',
    ],

    'frontend_url' => env('FRONTEND_URL', 'http://localhost:3010'),
    'backend_url' => env('BACKEND_URL', 'http://localhost:3011'),

    'auth' => [
        // Sanctum token lifetime per portal (minutes).
        'token_ttl' => [
            'frontend' => (int) env('TOKEN_TTL_FRONTEND', 60 * 24 * 7),
            'backend' => (int) env('TOKEN_TTL_BACKEND', 60 * 8),
        ],
        // Brute-force protection.
        'max_attempts_per_identity' => (int) env('LOGIN_MAX_ATTEMPTS', 5),
        'lockout_seconds' => (int) env('LOGIN_LOCKOUT_SECONDS', 900),
        // Check passwords against the HaveIBeenPwned k-anonymity API.
        'check_pwned_passwords' => (bool) env('CHECK_PWNED_PASSWORDS', false),
    ],

    'booking' => [
        // How long a seat is held while the student completes payment.
        'hold_minutes' => (int) env('SEAT_HOLD_MINUTES', 15),
        'max_active_holds_per_user' => (int) env('MAX_ACTIVE_HOLDS', 3),
    ],

    'billing' => [
        'currency' => env('BILLING_CURRENCY', 'INR'),
        'tax_percent' => (float) env('BILLING_TAX_PERCENT', 18),
    ],

    'payment' => [
        // razorpay | mock (mock is refused in production).
        'driver' => env('PAYMENT_DRIVER', 'mock'),
        'razorpay' => [
            'key_id' => env('RAZORPAY_KEY_ID'),
            'key_secret' => env('RAZORPAY_KEY_SECRET'),
            'webhook_secret' => env('RAZORPAY_WEBHOOK_SECRET'),
            'base_url' => 'https://api.razorpay.com/v1',
        ],
        'mock' => [
            'secret' => env('MOCK_PAYMENT_SECRET', env('APP_KEY')),
        ],
    ],

    'pagination' => [
        'default' => 12,
        'max' => 50,
    ],

    'uploads' => [
        'disk' => 'public',
        'max_image_kb' => 2048,
    ],
];

<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BatchController;
use App\Http\Controllers\Api\V1\BookingController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\CheckoutController;
use App\Http\Controllers\Api\V1\CourseController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\EnrollmentController;
use App\Http\Controllers\Api\V1\MetaController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\StudentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| EduTech API v1
|--------------------------------------------------------------------------
| Every route except the payment webhook requires a valid X-Client-Key
| (only our two Next.js servers have one). Protected routes also need a
| Sanctum bearer token issued for the same portal.
*/

Route::prefix('v1')->group(function () {

    Route::post('webhooks/razorpay', [CheckoutController::class, 'webhook'])->middleware('throttle:webhooks');

    Route::middleware(['client', 'throttle:api'])->group(function () {

        // ---- Public -------------------------------------------------------
        Route::prefix('auth')->controller(AuthController::class)->group(function () {
            Route::post('register', 'register')->middleware('throttle:register');
            Route::post('login', 'login')->middleware('throttle:login');
            Route::post('forgot-password', 'forgotPassword')->middleware('throttle:password-reset');
            Route::post('reset-password', 'resetPassword')->middleware('throttle:password-reset');
        });

        Route::get('meta', MetaController::class);
        Route::get('categories', [CategoryController::class, 'index']);
        Route::get('courses', [CourseController::class, 'index']);
        Route::get('courses/{course:slug}', [CourseController::class, 'show']);

        // ---- Signed in (both roles) ---------------------------------------
        Route::middleware(['auth:sanctum', 'session.valid'])->group(function () {
            Route::get('auth/me', [AuthController::class, 'me']);
            Route::post('auth/logout', [AuthController::class, 'logout']);
            Route::post('auth/logout-all', [AuthController::class, 'logoutAll']);

            Route::controller(ProfileController::class)->prefix('profile')->group(function () {
                Route::get('/', 'show');
                Route::put('/', 'update');
                Route::put('password', 'password')->middleware('throttle:password-change');
                Route::post('avatar', 'avatar')->middleware('throttle:uploads');
            });

            Route::get('dashboard', DashboardController::class);

            // Same endpoints for student and teacher — rows are scoped to the viewer.
            Route::get('bookings', [BookingController::class, 'index']);
            Route::get('bookings/{booking}', [BookingController::class, 'show']);
            Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel']);
            Route::get('orders', [OrderController::class, 'index']);
            Route::get('orders/{order}', [OrderController::class, 'show']);
            Route::get('enrollments', [EnrollmentController::class, 'index']);

            // ---- Student only ---------------------------------------------
            Route::middleware('role:student')->group(function () {
                Route::post('batches/{batch}/book', [BookingController::class, 'store'])->middleware('throttle:bookings');
                Route::post('orders/{order}/checkout', [CheckoutController::class, 'initiate'])->middleware('throttle:payments');
                Route::post('orders/{order}/verify', [CheckoutController::class, 'verify'])->middleware('throttle:payments');
            });

            // ---- Teacher only (admin panel) -------------------------------
            Route::middleware('role:teacher')->prefix('manage')->group(function () {
                Route::controller(CourseController::class)->group(function () {
                    Route::get('courses', 'manageIndex');
                    Route::post('courses', 'store');
                    Route::get('courses/{course}', 'manageShow');
                    Route::put('courses/{course}', 'update');
                    Route::delete('courses/{course}', 'destroy');
                    Route::post('courses/{course}/status', 'status');
                    Route::post('courses/{course}/thumbnail', 'thumbnail')->middleware('throttle:uploads');
                });

                Route::controller(BatchController::class)->group(function () {
                    Route::get('courses/{course}/batches', 'index');
                    Route::post('courses/{course}/batches', 'store');
                    Route::put('batches/{batch}', 'update');
                    Route::delete('batches/{batch}', 'destroy');
                });

                Route::get('students', [StudentController::class, 'index']);
                Route::patch('enrollments/{enrollment}', [EnrollmentController::class, 'update']);
            });
        });
    });
});

<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BatchStatus;
use App\Enums\BookingStatus;
use App\Enums\CourseLevel;
use App\Enums\CourseMode;
use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Option lists for filters and forms in both Next.js apps, so enum values
 * are defined once (here) and never duplicated by hand in the UI.
 */
class MetaController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'course_levels' => CourseLevel::options(),
            'course_modes' => CourseMode::options(),
            'course_statuses' => CourseStatus::options(),
            'batch_statuses' => BatchStatus::options(),
            'booking_statuses' => BookingStatus::options(),
            'order_statuses' => OrderStatus::options(),
            'enrollment_statuses' => EnrollmentStatus::options(),
            'billing' => [
                'currency' => config('edutech.billing.currency'),
                'tax_percent' => config('edutech.billing.tax_percent'),
            ],
            'booking' => [
                'hold_minutes' => config('edutech.booking.hold_minutes'),
            ],
            'payment_gateway' => config('edutech.payment.driver'),
        ]);
    }
}

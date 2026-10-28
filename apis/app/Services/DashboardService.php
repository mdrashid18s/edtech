<?php

namespace App\Services;

use App\Enums\BatchStatus;
use App\Enums\BookingStatus;
use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Models\Course;
use App\Models\CourseBatch;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\SeatBooking;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * One entry point — summary($viewer) — for both dashboards: the teacher
 * admin panel and the student profile page.
 */
class DashboardService
{
    public function summary(User $viewer): array
    {
        return $viewer->isTeacher() ? $this->teacher($viewer) : $this->student($viewer);
    }

    private function teacher(User $teacher): array
    {
        $courseIds = Course::withTrashed()->select('id')->where('teacher_id', $teacher->getKey());

        $courses = Course::query()->ownedBy($teacher)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $paid = Order::query()->whereIn('course_id', $courseIds)->where('status', OrderStatus::Paid->value);

        $seats = CourseBatch::query()
            ->whereIn('course_id', $courseIds)
            ->whereIn('status', [BatchStatus::Upcoming->value, BatchStatus::Ongoing->value])
            ->selectRaw('COALESCE(SUM(total_seats), 0) as total, COALESCE(SUM(booked_seats), 0) as booked')
            ->first();

        $driver = DB::connection()->getDriverName();
        $monthExpr = $driver === 'sqlite' ? "strftime('%Y-%m', paid_at)" : "DATE_FORMAT(paid_at, '%Y-%m')";

        return [
            'role' => 'teacher',
            'stats' => [
                'courses_total' => (int) $courses->sum(),
                'courses_published' => (int) ($courses[CourseStatus::Published->value] ?? 0),
                'courses_draft' => (int) ($courses[CourseStatus::Draft->value] ?? 0),
                'students' => Enrollment::query()->whereIn('course_id', $courseIds)
                    ->where('status', '!=', EnrollmentStatus::Cancelled->value)
                    ->distinct()->count('user_id'),
                'revenue_total' => number_format((float) (clone $paid)->sum('total'), 2, '.', ''),
                'revenue_month' => number_format((float) (clone $paid)->where('paid_at', '>=', now()->startOfMonth())->sum('total'), 2, '.', ''),
                'pending_bookings' => SeatBooking::query()->whereIn('course_id', $courseIds)->where('status', BookingStatus::Held->value)->count(),
                'seats_total' => (int) $seats->total,
                'seats_booked' => (int) $seats->booked,
            ],
            'revenue_by_month' => (clone $paid)
                ->where('paid_at', '>=', now()->subMonths(5)->startOfMonth())
                ->selectRaw("{$monthExpr} as month, SUM(total) as revenue, COUNT(*) as orders")
                ->groupBy('month')
                ->orderBy('month')
                ->get()
                ->map(fn ($row) => ['month' => $row->month, 'revenue' => number_format((float) $row->revenue, 2, '.', ''), 'orders' => (int) $row->orders]),
            'top_courses' => Course::query()->ownedBy($teacher)
                ->withCount(['enrollments as students_count' => fn ($q) => $q->where('status', '!=', EnrollmentStatus::Cancelled->value)])
                ->orderByDesc('students_count')
                ->limit(5)
                ->get(['id', 'uuid', 'title', 'slug', 'status'])
                ->map(fn (Course $c) => ['id' => $c->uuid, 'title' => $c->title, 'slug' => $c->slug, 'status' => $c->status->value, 'students_count' => $c->students_count]),
        ];
    }

    private function student(User $student): array
    {
        $enrollments = Enrollment::query()->where('user_id', $student->getKey())
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return [
            'role' => 'student',
            'stats' => [
                'enrollments_active' => (int) ($enrollments[EnrollmentStatus::Active->value] ?? 0),
                'enrollments_completed' => (int) ($enrollments[EnrollmentStatus::Completed->value] ?? 0),
                'pending_bookings' => SeatBooking::query()->where('user_id', $student->getKey())
                    ->where('status', BookingStatus::Held->value)->where('expires_at', '>', now())->count(),
                'total_spent' => number_format((float) Order::query()->where('user_id', $student->getKey())
                    ->where('status', OrderStatus::Paid->value)->sum('total'), 2, '.', ''),
            ],
            'upcoming' => Enrollment::query()
                ->join('course_batches as b', 'b.id', '=', 'enrollments.batch_id')
                ->where('enrollments.user_id', $student->getKey())
                ->where('enrollments.status', EnrollmentStatus::Active->value)
                ->where('b.start_date', '>=', today())
                ->orderBy('b.start_date')
                ->select('enrollments.*')
                ->with(['course', 'batch'])
                ->limit(5)
                ->get()
                ->map(fn (Enrollment $e) => [
                    'id' => $e->uuid,
                    'course' => ['title' => $e->course->title, 'slug' => $e->course->slug],
                    'batch' => ['name' => $e->batch->name, 'start_date' => $e->batch->start_date?->toDateString(), 'schedule' => $e->batch->schedule],
                ]),
        ];
    }
}

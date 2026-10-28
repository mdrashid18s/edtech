<?php

namespace App\Services;

use App\Enums\EnrollmentStatus;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\User;
use App\Support\ListQuery;
use App\Support\ViewerScope;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class EnrollmentService
{
    private const SORTS = ['enrolled_at' => 'enrolled_at', 'progress' => 'progress_percent', 'status' => 'status'];

    public function __construct(private readonly AuditService $audit) {}

    /** Student: "my courses". Teacher: students enrolled in my courses. Same function. */
    public function paginate(array $filters, User $viewer): LengthAwarePaginator
    {
        $query = Enrollment::query()
            ->with(['course.teacher', 'batch', 'user'])
            ->when($filters['status'] ?? null, fn (Builder $q, string $s) => $q->where('status', $s))
            ->when($filters['course'] ?? null, fn (Builder $q, string $uuid) => $q->whereHas('course', fn ($c) => $c->where('uuid', $uuid)));

        ViewerScope::apply($query, $viewer);

        return ListQuery::for($query)->sort($filters['sort'] ?? null, self::SORTS, '-enrolled_at')->paginate($filters['per_page'] ?? null);
    }

    /**
     * Turn a paid order into an enrollment. Re-activates a previously
     * cancelled enrollment of the same batch (unique user_id + batch_id).
     */
    public function enrolFromOrder(Order $order): Enrollment
    {
        $enrollment = Enrollment::query()
            ->where('user_id', $order->user_id)
            ->where('batch_id', $order->batch_id)
            ->first() ?? new Enrollment;

        $enrollment->forceFill([
            'user_id' => $order->user_id,
            'batch_id' => $order->batch_id,
            'course_id' => $order->course_id,
            'order_id' => $order->getKey(),
            'seat_booking_id' => $order->seat_booking_id,
            'status' => EnrollmentStatus::Active,
            'enrolled_at' => now(),
            'completed_at' => null,
        ])->save();

        $this->audit->log('enrollment.created', $enrollment, ['order' => $order->order_number], $order->user);

        return $enrollment;
    }

    /** Teacher updates progress / marks complete. */
    public function update(Enrollment $enrollment, array $data): Enrollment
    {
        $status = isset($data['status']) ? EnrollmentStatus::from($data['status']) : $enrollment->status;
        $progress = $data['progress_percent'] ?? $enrollment->progress_percent;

        if ($status === EnrollmentStatus::Completed) {
            $progress = 100;
        }

        $enrollment->forceFill([
            'status' => $status,
            'progress_percent' => $progress,
            'completed_at' => $status === EnrollmentStatus::Completed ? ($enrollment->completed_at ?? now()) : null,
        ])->save();

        $this->audit->log('enrollment.updated', $enrollment, ['status' => $status->value, 'progress' => $progress]);

        return $enrollment->load(['course', 'batch', 'user']);
    }
}

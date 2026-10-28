<?php

namespace App\Services;

use App\Enums\BatchStatus;
use App\Enums\BookingStatus;
use App\Exceptions\BusinessException;
use App\Models\Course;
use App\Models\CourseBatch;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Batches (time slots with a fixed number of seats) of a course.
 */
class BatchService
{
    public function __construct(private readonly AuditService $audit) {}

    public function forCourse(Course $course): Collection
    {
        return $course->batches()
            ->withCount(['enrollments as enrolled_count'])
            ->orderBy('start_date')
            ->get();
    }

    public function create(Course $course, array $data): CourseBatch
    {
        $batch = new CourseBatch($data);
        $batch->course()->associate($course);
        $batch->status ??= BatchStatus::Upcoming;
        $batch->save();

        $this->audit->log('batch.created', $batch);

        return $batch;
    }

    /** Seats can never drop below the number already booked (checked under a row lock). */
    public function update(CourseBatch $batch, array $data): CourseBatch
    {
        return DB::transaction(function () use ($batch, $data) {
            $locked = CourseBatch::query()->whereKey($batch->getKey())->lockForUpdate()->firstOrFail();

            if (isset($data['total_seats']) && (int) $data['total_seats'] < $locked->booked_seats) {
                throw BusinessException::make('seats_below_booked', "Total seats cannot be less than the {$locked->booked_seats} seats already booked.");
            }

            if (($data['status'] ?? null) === BatchStatus::Cancelled->value && $this->hasActiveBookings($locked)) {
                throw BusinessException::make('has_bookings', 'Cancel the active seat bookings of this batch first.', 409);
            }

            $locked->fill($data)->save();
            $this->audit->log('batch.updated', $locked, ['fields' => array_keys($locked->getChanges())]);

            return $locked;
        });
    }

    public function delete(CourseBatch $batch): void
    {
        if ($batch->bookings()->exists()) {
            throw BusinessException::make('has_bookings', 'This batch already has bookings. Cancel it instead of deleting.', 409);
        }

        $batch->delete();
        $this->audit->log('batch.deleted', $batch);
    }

    private function hasActiveBookings(CourseBatch $batch): bool
    {
        return $batch->bookings()->whereIn('status', BookingStatus::occupying())->exists();
    }
}

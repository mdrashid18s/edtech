<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Exceptions\BusinessException;
use App\Models\CourseBatch;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\SeatBooking;
use App\Models\User;
use App\Support\ListQuery;
use App\Support\Reference;
use App\Support\ViewerScope;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

/**
 * Seat booking.
 *
 * Overbooking is impossible: the batch row is locked (SELECT … FOR UPDATE)
 * while the seat counter is checked and changed, and a unique index on
 * seat_bookings.active_key stops one student holding two seats in a batch
 * even if two requests race past the application checks.
 */
class BookingService
{
    private const SORTS = ['created_at' => 'created_at', 'expires_at' => 'expires_at', 'status' => 'status'];

    public function __construct(
        private readonly AuditService $audit,
        private readonly PricingService $pricing,
        private readonly EnrollmentService $enrollments,
    ) {}

    /** Same list for both roles — ViewerScope decides which rows are visible. */
    public function paginate(array $filters, User $viewer): LengthAwarePaginator
    {
        $query = SeatBooking::query()
            ->with(['course', 'batch', 'order', 'user'])
            ->when($filters['status'] ?? null, fn (Builder $q, string $s) => $q->where('status', $s))
            ->when($filters['course'] ?? null, fn (Builder $q, string $uuid) => $q->whereHas('course', fn ($c) => $c->where('uuid', $uuid)));

        ViewerScope::apply($query, $viewer);

        return ListQuery::for($query)->sort($filters['sort'] ?? null, self::SORTS)->paginate($filters['per_page'] ?? null);
    }

    /**
     * Reserve a seat and create the order to pay for it. Calling it twice
     * for the same batch returns the existing order (idempotent).
     */
    public function hold(User $student, CourseBatch $batch): Order
    {
        try {
            $order = DB::transaction(fn () => $this->holdInTransaction($student, $batch));
        } catch (UniqueConstraintViolationException) {
            throw BusinessException::make('already_booked', 'You already have a seat in this batch.', 409);
        }

        return $order->load(['course', 'batch', 'booking']);
    }

    public function cancel(SeatBooking $booking, User $actor, ?string $reason = null): SeatBooking
    {
        DB::transaction(function () use ($booking, $actor, $reason) {
            $batch = CourseBatch::query()->whereKey($booking->batch_id)->lockForUpdate()->firstOrFail();
            $booking = SeatBooking::query()->whereKey($booking->getKey())->lockForUpdate()->firstOrFail();

            if (! in_array($booking->status->value, BookingStatus::occupying(), true)) {
                throw BusinessException::make('not_cancellable', 'This booking is no longer active.', 409);
            }

            $wasPaid = $booking->status === BookingStatus::Confirmed;
            $this->release($booking, $batch, BookingStatus::Cancelled, $reason ?? 'Cancelled by '.$actor->role->value);

            if ($wasPaid) {
                Enrollment::query()->where('seat_booking_id', $booking->getKey())
                    ->update(['status' => EnrollmentStatus::Cancelled->value]);
            }
        });

        $this->audit->log('booking.cancelled', $booking, ['reason' => $reason]);

        return $booking->refresh()->load(['course', 'batch', 'order']);
    }

    /** Release seats whose payment window has passed. Run every minute by the scheduler. */
    public function releaseExpired(): int
    {
        $released = 0;

        SeatBooking::query()
            ->where('status', BookingStatus::Held->value)
            ->where('expires_at', '<', now())
            ->select(['id', 'batch_id'])
            ->chunkById(200, function ($bookings) use (&$released) {
                foreach ($bookings as $stale) {
                    $released += (int) DB::transaction(function () use ($stale) {
                        $batch = CourseBatch::query()->whereKey($stale->batch_id)->lockForUpdate()->first();
                        $booking = SeatBooking::query()->whereKey($stale->id)->lockForUpdate()->first();

                        if (! $batch || ! $booking?->holdHasLapsed()) {
                            return false;
                        }

                        $this->release($booking, $batch, BookingStatus::Expired, 'Payment window expired');

                        return true;
                    });
                }
            });

        return $released;
    }

    /**
     * Called by checkout after a verified payment, inside its transaction.
     * Re-acquires the seat if the hold lapsed meanwhile; returns false when
     * the batch filled up (the caller then flags the order for refund).
     */
    public function confirmForPayment(SeatBooking $booking): bool
    {
        $batch = CourseBatch::query()->whereKey($booking->batch_id)->lockForUpdate()->firstOrFail();

        // A lapsed-but-unswept hold still counts in booked_seats; only a released one needs a new seat.
        $needsSeat = ! in_array($booking->status->value, BookingStatus::occupying(), true);
        if ($needsSeat && $batch->seatsLeft() < 1) {
            return false;
        }

        // Saved before the counter moves, so a unique-key failure here leaves the counter untouched.
        $booking->forceFill([
            'status' => BookingStatus::Confirmed,
            'confirmed_at' => now(),
            'expires_at' => null,
            'cancelled_at' => null,
            'cancel_reason' => null,
        ])->save();

        if ($needsSeat) {
            $batch->increment('booked_seats');
        }

        return true;
    }

    private function holdInTransaction(User $student, CourseBatch $batch): Order
    {
        $batch = CourseBatch::query()->whereKey($batch->getKey())->lockForUpdate()->firstOrFail();
        $course = $batch->course;

        if (! $course?->isPublished()) {
            throw BusinessException::make('course_unavailable', 'This course is not open for booking.');
        }
        if (! $batch->status->isBookable()) {
            throw BusinessException::make('batch_closed', 'Booking is closed for this batch.');
        }

        $alreadyEnrolled = Enrollment::query()
            ->where('user_id', $student->getKey())
            ->where('batch_id', $batch->getKey())
            ->where('status', '!=', EnrollmentStatus::Cancelled->value)
            ->exists();
        if ($alreadyEnrolled) {
            throw BusinessException::make('already_enrolled', 'You are already enrolled in this batch.', 409);
        }

        $existing = SeatBooking::query()
            ->where('user_id', $student->getKey())
            ->where('batch_id', $batch->getKey())
            ->whereIn('status', BookingStatus::occupying())
            ->lockForUpdate()
            ->first();

        if ($existing && ! $existing->holdHasLapsed()) {
            return $existing->order;
        }
        if ($existing) {
            $this->release($existing, $batch, BookingStatus::Expired, 'Payment window expired');
        }

        $activeHolds = SeatBooking::query()
            ->where('user_id', $student->getKey())
            ->where('status', BookingStatus::Held->value)
            ->where('expires_at', '>', now())
            ->count();
        if ($activeHolds >= config('edutech.booking.max_active_holds_per_user')) {
            throw BusinessException::make('too_many_holds', 'Please complete or cancel your pending bookings first.', 429);
        }

        if ($batch->seatsLeft() < 1) {
            throw BusinessException::make('sold_out', 'Sorry, this batch is full.', 409);
        }

        $batch->increment('booked_seats');

        $booking = new SeatBooking;
        $booking->forceFill([
            'reference' => Reference::booking(),
            'user_id' => $student->getKey(),
            'batch_id' => $batch->getKey(),
            'course_id' => $course->getKey(),
            'status' => BookingStatus::Held,
            'expires_at' => now()->addMinutes(config('edutech.booking.hold_minutes')),
        ])->save();

        $order = new Order;
        $order->forceFill([
            ...$this->pricing->quote($course),
            'order_number' => Reference::order(),
            'user_id' => $student->getKey(),
            'course_id' => $course->getKey(),
            'batch_id' => $batch->getKey(),
            'seat_booking_id' => $booking->getKey(),
            'status' => OrderStatus::Pending,
        ])->save();

        $this->audit->log('booking.held', $booking, ['order' => $order->order_number], $student);

        // Free course: no payment step, enrol immediately.
        if ((float) $order->total === 0.0) {
            $this->confirmForPayment($booking);
            $order->forceFill(['status' => OrderStatus::Paid, 'paid_at' => now()])->save();
            $this->enrollments->enrolFromOrder($order);
        }

        return $order;
    }

    private function release(SeatBooking $booking, CourseBatch $batch, BookingStatus $status, string $reason): void
    {
        if ($batch->booked_seats > 0) {
            $batch->decrement('booked_seats');
        }

        $booking->forceFill([
            'status' => $status,
            'cancelled_at' => now(),
            'cancel_reason' => $reason,
        ])->save();

        $order = Order::query()->where('seat_booking_id', $booking->getKey())->lockForUpdate()->first();
        if ($order) {
            $order->forceFill([
                'status' => $order->status === OrderStatus::Paid ? OrderStatus::RefundPending : OrderStatus::Cancelled,
            ])->save();
        }
    }
}

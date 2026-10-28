<?php

namespace App\Policies;

use App\Enums\BookingStatus;
use App\Models\SeatBooking;
use App\Models\User;
use App\Policies\Concerns\OwnsThroughCourse;

class SeatBookingPolicy
{
    use OwnsThroughCourse;

    public function view(User $user, SeatBooking $booking): bool
    {
        return $this->canSee($user, $booking);
    }

    /** Students may drop an unpaid hold; a paid seat can only be cancelled by the teacher (refund flow). */
    public function cancel(User $user, SeatBooking $booking): bool
    {
        if ($user->isStudent()) {
            return (int) $booking->user_id === (int) $user->getKey() && $booking->status === BookingStatus::Held;
        }

        return $this->teachesCourse($user, $booking);
    }
}

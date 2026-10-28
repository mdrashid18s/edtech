<?php

namespace App\Policies\Concerns;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Row-level access shared by bookings, orders and enrollments: the student who
 * owns the row, or the teacher who owns its course. Mirrors ViewerScope.
 */
trait OwnsThroughCourse
{
    protected function canSee(User $user, Model $row): bool
    {
        if ($user->isStudent()) {
            return (int) $row->user_id === (int) $user->getKey();
        }

        return $this->teachesCourse($user, $row);
    }

    protected function teachesCourse(User $user, Model $row): bool
    {
        return $user->isTeacher()
            && Course::withTrashed()->whereKey($row->course_id)->where('teacher_id', $user->getKey())->exists();
    }
}

<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

/**
 * A teacher manages only their own courses (and everything under them).
 */
class CoursePolicy
{
    public function manage(User $user, Course $course): bool
    {
        return $user->isTeacher() && (int) $course->teacher_id === (int) $user->getKey();
    }
}

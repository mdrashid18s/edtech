<?php

namespace App\Policies;

use App\Models\Enrollment;
use App\Models\User;
use App\Policies\Concerns\OwnsThroughCourse;

class EnrollmentPolicy
{
    use OwnsThroughCourse;

    public function view(User $user, Enrollment $enrollment): bool
    {
        return $this->canSee($user, $enrollment);
    }

    public function update(User $user, Enrollment $enrollment): bool
    {
        return $this->teachesCourse($user, $enrollment);
    }
}

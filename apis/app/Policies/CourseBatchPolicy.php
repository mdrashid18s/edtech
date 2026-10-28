<?php

namespace App\Policies;

use App\Models\CourseBatch;
use App\Models\User;

class CourseBatchPolicy
{
    public function manage(User $user, CourseBatch $batch): bool
    {
        return $user->isTeacher() && $batch->course()->where('teacher_id', $user->getKey())->exists();
    }
}

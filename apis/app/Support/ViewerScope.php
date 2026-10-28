<?php

namespace App\Support;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * One rule, used by every list that both roles can see (bookings, orders,
 * enrollments): a student sees only rows they own, a teacher sees only rows
 * that belong to their own courses. This is the IDOR guard for list endpoints.
 */
final class ViewerScope
{
    public static function apply(Builder $query, User $viewer, string $userColumn = 'user_id', string $courseColumn = 'course_id'): Builder
    {
        $table = $query->getModel()->getTable();

        if ($viewer->isTeacher()) {
            // Sub-select instead of whereHas: uses the courses(teacher_id, status) index, no correlated subquery.
            return $query->whereIn("{$table}.{$courseColumn}", Course::withTrashed()->select('id')->where('teacher_id', $viewer->getKey()));
        }

        return $query->where("{$table}.{$userColumn}", $viewer->getKey());
    }
}

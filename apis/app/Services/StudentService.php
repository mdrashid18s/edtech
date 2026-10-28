<?php

namespace App\Services;

use App\Enums\EnrollmentStatus;
use App\Enums\UserRole;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use App\Support\ListQuery;
use App\Support\Search;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/**
 * Students as seen by a teacher: only students enrolled in that teacher's
 * courses are visible — never the whole user table.
 */
class StudentService
{
    private const SORTS = ['name' => 'name', 'created_at' => 'created_at', 'courses' => 'enrollments_count'];

    public function paginate(array $filters, User $teacher): LengthAwarePaginator
    {
        $courseIds = Course::withTrashed()->select('id')->where('teacher_id', $teacher->getKey());
        $inMyCourses = fn ($q) => $q->whereIn('course_id', $courseIds)->where('status', '!=', EnrollmentStatus::Cancelled->value);

        $query = User::query()
            ->role(UserRole::Student)
            ->with('profile')
            ->whereIn('id', Enrollment::query()->select('user_id')->where($inMyCourses))
            ->withCount(['enrollments' => $inMyCourses])
            ->when($filters['search'] ?? null, function (Builder $q, string $term) {
                $like = Search::like($term);
                $q->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like)->orWhere('phone', 'like', $like));
            });

        return ListQuery::for($query)->sort($filters['sort'] ?? null, self::SORTS)->paginate($filters['per_page'] ?? null);
    }
}

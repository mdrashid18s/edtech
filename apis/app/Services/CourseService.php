<?php

namespace App\Services;

use App\Enums\BatchStatus;
use App\Enums\BookingStatus;
use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Exceptions\BusinessException;
use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use App\Support\ListQuery;
use App\Support\Reference;
use App\Support\Search;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Course catalogue (public website) and course management (teacher panel).
 * `paginate()` is ONE function for both: pass a teacher to get that
 * teacher's courses in any status, pass nothing to get the public catalogue.
 */
class CourseService
{
    private const SORTS = [
        'published_at' => 'published_at',
        'created_at' => 'created_at',
        'title' => 'title',
        'price' => 'price',
        'students' => 'students_count',
    ];

    public function __construct(
        private readonly AuditService $audit,
        private readonly UploadService $uploads,
        private readonly CategoryService $categories,
    ) {}

    public function paginate(array $filters, ?User $teacher = null): LengthAwarePaginator
    {
        $query = Course::query()
            ->with(['teacher.profile', 'category'])
            ->withCount(['enrollments as students_count' => fn (Builder $q) => $q->where('status', '!=', EnrollmentStatus::Cancelled->value)])
            ->withMin(['batches as next_batch_date' => fn (Builder $q) => $q->whereIn('status', [BatchStatus::Upcoming->value, BatchStatus::Ongoing->value])], 'start_date');

        if ($teacher) {
            $query->ownedBy($teacher)
                ->withCount('batches')
                ->withSum(['orders as revenue' => fn (Builder $q) => $q->where('status', OrderStatus::Paid->value)], 'total')
                ->when($filters['status'] ?? null, fn (Builder $q, string $status) => $q->where('status', $status));
        } else {
            $query->published();
        }

        $this->applyFilters($query, $filters);

        return ListQuery::for($query)
            ->sort($filters['sort'] ?? null, self::SORTS, $teacher ? '-created_at' : '-published_at')
            ->paginate($filters['per_page'] ?? null);
    }

    /** Public course page: only published courses, with bookable batches. */
    public function findPublished(Course $course): Course
    {
        if (! $course->isPublished() || $course->published_at?->isFuture()) {
            throw BusinessException::make('not_found', 'Course not found.', 404);
        }

        return $this->withDetails($course, publicOnly: true);
    }

    public function withDetails(Course $course, bool $publicOnly = false): Course
    {
        return $course->load([
            'teacher.profile',
            'category',
            'batches' => fn ($q) => $q
                ->when($publicOnly, fn ($q) => $q->whereIn('status', [BatchStatus::Upcoming->value, BatchStatus::Ongoing->value]))
                ->orderBy('start_date'),
        ])->loadCount(['enrollments as students_count' => fn ($q) => $q->where('status', '!=', EnrollmentStatus::Cancelled->value)]);
    }

    public function create(User $teacher, array $data): Course
    {
        $course = new Course(Arr::except($data, ['status']));
        $course->forceFill([
            'teacher_id' => $teacher->getKey(),
            'slug' => Reference::slug($data['title']),
            'currency' => config('edutech.billing.currency'),
            'status' => CourseStatus::Draft,
        ])->save();

        $this->audit->log('course.created', $course);

        return $this->withDetails($course);
    }

    /** The slug stays stable on title change so shared links keep working. */
    public function update(Course $course, array $data): Course
    {
        $course->fill(Arr::except($data, ['status']))->save();
        $this->audit->log('course.updated', $course, ['fields' => array_keys($course->getChanges())]);
        $this->categories->forget();

        return $this->withDetails($course);
    }

    public function changeStatus(Course $course, CourseStatus $status): Course
    {
        if ($status === CourseStatus::Published && ! $course->batches()->exists()) {
            throw BusinessException::make('no_batches', 'Add at least one batch before publishing this course.');
        }

        $course->forceFill([
            'status' => $status,
            'published_at' => $status === CourseStatus::Published ? ($course->published_at ?? now()) : $course->published_at,
        ])->save();

        $this->audit->log('course.status_changed', $course, ['status' => $status->value]);
        $this->categories->forget();

        return $this->withDetails($course);
    }

    public function updateThumbnail(Course $course, UploadedFile $file): Course
    {
        $path = $this->uploads->replaceImage($file, 'courses', $course->thumbnail_path);
        $course->forceFill(['thumbnail_path' => $path])->save();

        return $this->withDetails($course);
    }

    /** Soft delete only — orders and enrollments keep pointing at the course. */
    public function delete(Course $course): void
    {
        $hasActiveSeats = $course->bookings()->whereIn('status', BookingStatus::occupying())->exists();
        if ($hasActiveSeats) {
            throw BusinessException::make('has_bookings', 'This course has active seat bookings. Archive it instead.', 409);
        }

        DB::transaction(function () use ($course) {
            $course->forceFill(['status' => CourseStatus::Archived])->save();
            $course->delete();
        });

        $this->audit->log('course.deleted', $course);
        $this->categories->forget();
    }

    private function applyFilters(Builder $query, array $filters): void
    {
        if ($term = $filters['search'] ?? null) {
            $expression = Search::fullText($term);
            $expression !== ''
                ? $query->whereFullText(['title', 'short_description'], $expression, ['mode' => 'boolean'])
                : $query->where('title', 'like', Search::like($term));
        }

        $query
            ->when($filters['category'] ?? null, fn (Builder $q, string $slug) => $q->whereIn('category_id', Category::select('id')->where('slug', $slug)))
            ->when($filters['level'] ?? null, fn (Builder $q, string $level) => $q->where('level', $level))
            ->when($filters['mode'] ?? null, fn (Builder $q, string $mode) => $q->where('mode', $mode))
            ->when(($filters['price'] ?? null) === 'free', fn (Builder $q) => $q->where(fn ($w) => $w->where('price', 0)->orWhere('sale_price', 0)))
            ->when(($filters['price'] ?? null) === 'paid', fn (Builder $q) => $q->where('price', '>', 0)->where(fn ($w) => $w->whereNull('sale_price')->orWhere('sale_price', '>', 0)))
            ->when(filter_var($filters['featured'] ?? false, FILTER_VALIDATE_BOOL), fn (Builder $q) => $q->where('is_featured', true));
    }
}

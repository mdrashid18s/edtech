<?php

namespace App\Models;

use App\Enums\CourseLevel;
use App\Enums\CourseMode;
use App\Enums\CourseStatus;
use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Course extends Model
{
    use HasUuid, SoftDeletes;

    // teacher_id, status, published_at and thumbnail_path are set by CourseService only.
    protected $fillable = [
        'category_id',
        'title',
        'short_description',
        'description',
        'level',
        'mode',
        'language',
        'duration_hours',
        'price',
        'sale_price',
        'what_you_learn',
        'requirements',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'level' => CourseLevel::class,
            'mode' => CourseMode::class,
            'status' => CourseStatus::class,
            'price' => 'decimal:2',
            'sale_price' => 'decimal:2',
            'duration_hours' => 'integer',
            'what_you_learn' => 'array',
            'requirements' => 'array',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function batches(): HasMany
    {
        return $this->hasMany(CourseBatch::class);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(SeatBooking::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /** Price the student actually pays (before tax). */
    public function effectivePrice(): string
    {
        return $this->sale_price ?? $this->price;
    }

    public function isPublished(): bool
    {
        return $this->status === CourseStatus::Published;
    }

    public function scopePublished(Builder $query): void
    {
        $query->where('status', CourseStatus::Published->value)
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function scopeOwnedBy(Builder $query, User $teacher): void
    {
        $query->where('teacher_id', $teacher->getKey());
    }
}

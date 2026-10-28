<?php

namespace App\Models;

use App\Enums\BatchStatus;
use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CourseBatch extends Model
{
    use HasUuid;

    // course_id and booked_seats are never mass assignable.
    protected $fillable = [
        'name',
        'start_date',
        'end_date',
        'schedule',
        'start_time',
        'end_time',
        'venue',
        'total_seats',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => BatchStatus::class,
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
            'total_seats' => 'integer',
            'booked_seats' => 'integer',
        ];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(SeatBooking::class, 'batch_id');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class, 'batch_id');
    }

    public function seatsLeft(): int
    {
        return max(0, $this->total_seats - $this->booked_seats);
    }

    public function isBookable(): bool
    {
        return $this->status->isBookable() && $this->seatsLeft() > 0;
    }
}

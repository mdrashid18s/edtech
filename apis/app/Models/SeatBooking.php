<?php

namespace App\Models;

use App\Enums\BookingStatus;
use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class SeatBooking extends Model
{
    use HasUuid;

    // Every column is written by BookingService under a transaction; nothing is mass assignable.
    protected $guarded = ['*'];

    protected $hidden = ['active_key'];

    protected function casts(): array
    {
        return [
            'status' => BookingStatus::class,
            'expires_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(CourseBatch::class, 'batch_id');
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class)->withTrashed();
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class);
    }

    public function isHeld(): bool
    {
        return $this->status === BookingStatus::Held;
    }

    public function holdHasLapsed(): bool
    {
        return $this->isHeld() && $this->expires_at !== null && $this->expires_at->isPast();
    }
}

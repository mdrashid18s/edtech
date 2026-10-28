<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Models\Concerns\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    use HasUuid;

    // Amounts are always computed server side; nothing is mass assignable.
    protected $guarded = ['*'];

    protected function casts(): array
    {
        return [
            'status' => OrderStatus::class,
            'subtotal' => 'decimal:2',
            'discount' => 'decimal:2',
            'tax' => 'decimal:2',
            'total' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class)->withTrashed();
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(CourseBatch::class, 'batch_id');
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(SeatBooking::class, 'seat_booking_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function enrollment(): HasOne
    {
        return $this->hasOne(Enrollment::class);
    }

    /** Amount in the smallest currency unit (paise) for payment gateways. */
    public function totalInMinorUnits(): int
    {
        // Pin to two decimals, then drop the point: no float drift reaches the paise value.
        return (int) str_replace('.', '', number_format((float) $this->total, 2, '.', ''));
    }
}

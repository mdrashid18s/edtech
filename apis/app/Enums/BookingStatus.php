<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum BookingStatus: string
{
    use HasValues;

    case Held = 'held';
    case Confirmed = 'confirmed';
    case Cancelled = 'cancelled';
    case Expired = 'expired';

    /** Statuses that occupy a seat. */
    public static function occupying(): array
    {
        return [self::Held->value, self::Confirmed->value];
    }
}

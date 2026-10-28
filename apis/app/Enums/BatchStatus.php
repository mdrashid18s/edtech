<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum BatchStatus: string
{
    use HasValues;

    case Upcoming = 'upcoming';
    case Ongoing = 'ongoing';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    public function isBookable(): bool
    {
        return in_array($this, [self::Upcoming, self::Ongoing], true);
    }
}

<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum EnrollmentStatus: string
{
    use HasValues;

    case Active = 'active';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
}

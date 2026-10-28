<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum CourseMode: string
{
    use HasValues;

    case Online = 'online';
    case Offline = 'offline';
    case Hybrid = 'hybrid';
}

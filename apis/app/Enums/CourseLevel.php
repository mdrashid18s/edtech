<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum CourseLevel: string
{
    use HasValues;

    case Beginner = 'beginner';
    case Intermediate = 'intermediate';
    case Advanced = 'advanced';
    case AllLevels = 'all_levels';
}

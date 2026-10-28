<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum UserRole: string
{
    use HasValues;

    case Teacher = 'teacher';
    case Student = 'student';

    /** Sanctum ability granted to tokens of this role. */
    public function ability(): string
    {
        return 'role:'.$this->value;
    }
}

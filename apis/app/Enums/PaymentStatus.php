<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

enum PaymentStatus: string
{
    use HasValues;

    case Created = 'created';
    case Captured = 'captured';
    case Failed = 'failed';
}

<?php

namespace App\Services;

use App\Models\Course;
use App\Support\Money;

/**
 * The only place prices are calculated. The client never sends an amount.
 */
class PricingService
{
    /** @return array{subtotal: string, discount: string, tax: string, total: string, currency: string} */
    public function quote(Course $course): array
    {
        $listMinor = Money::toMinor($course->price);
        $payMinor = Money::toMinor($course->effectivePrice());
        $taxMinor = Money::percentOf($payMinor, (float) config('edutech.billing.tax_percent'));

        return [
            'subtotal' => Money::fromMinor($listMinor),
            'discount' => Money::fromMinor($listMinor - $payMinor),
            'tax' => Money::fromMinor($taxMinor),
            'total' => Money::fromMinor($payMinor + $taxMinor),
            'currency' => $course->currency,
        ];
    }
}

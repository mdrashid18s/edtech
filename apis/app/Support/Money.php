<?php

namespace App\Support;

/**
 * Integer (minor unit) money maths. Floats are never used for amounts.
 */
final class Money
{
    public static function toMinor(string|int|float $amount): int
    {
        return (int) str_replace('.', '', number_format((float) $amount, 2, '.', ''));
    }

    public static function fromMinor(int $minor): string
    {
        return number_format($minor / 100, 2, '.', '');
    }

    /** Percentage of an amount, rounded half-up to the nearest paisa. */
    public static function percentOf(int $minor, float $percent): int
    {
        $basisPoints = (int) round($percent * 100);

        return intdiv($minor * $basisPoints + 5000, 10000);
    }
}

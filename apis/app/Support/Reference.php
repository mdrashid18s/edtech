<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Human friendly, non-sequential references (BK-…, ET-…). Random so they
 * can't be guessed or used to estimate sales volume.
 */
final class Reference
{
    private const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public static function booking(): string
    {
        return 'BK-'.self::random(10);
    }

    public static function order(): string
    {
        return 'ET-'.now()->format('ymd').'-'.self::random(8);
    }

    public static function random(int $length): string
    {
        $out = '';
        $max = strlen(self::ALPHABET) - 1;
        for ($i = 0; $i < $length; $i++) {
            $out .= self::ALPHABET[random_int(0, $max)];
        }

        return $out;
    }

    public static function slug(string $title): string
    {
        return Str::slug(Str::limit($title, 150, '')).'-'.Str::lower(self::random(6));
    }
}

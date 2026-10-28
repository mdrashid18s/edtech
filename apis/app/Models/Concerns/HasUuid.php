<?php

namespace App\Models\Concerns;

use Illuminate\Support\Str;

/**
 * Public identifier: auto-increment ids never leave the API (prevents
 * enumeration / IDOR guessing); routes bind on the UUID instead.
 */
trait HasUuid
{
    protected static function bootHasUuid(): void
    {
        static::creating(function ($model) {
            $model->uuid ??= (string) Str::uuid7();
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}

<?php

namespace App\Enums\Concerns;

/**
 * Shared helpers for backed enums (used by migrations, validation and API meta).
 */
trait HasValues
{
    /** @return list<string> */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(
            fn (self $case) => ['value' => $case->value, 'label' => $case->label()],
            self::cases(),
        );
    }

    public function label(): string
    {
        return ucwords(str_replace('_', ' ', $this->value));
    }
}

<?php

namespace App\Support;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

/**
 * Reusable sort + paginate for every list endpoint.
 *
 * Sort columns come from a whitelist only, so user input can never reach an
 * ORDER BY clause (SQL injection) and page size is clamped (cheap DoS).
 */
final class ListQuery
{
    private function __construct(private readonly Builder $query) {}

    public static function for(Builder $query): self
    {
        return new self($query);
    }

    /**
     * @param  string|null  $sort  e.g. "-created_at" (desc) or "price" (asc)
     * @param  array<string, string>  $allowed  public sort key => column
     */
    public function sort(?string $sort, array $allowed, string $default = '-created_at'): self
    {
        $sort = $sort ?: $default;
        $direction = str_starts_with($sort, '-') ? 'desc' : 'asc';
        $key = ltrim($sort, '-');

        if (! array_key_exists($key, $allowed)) {
            return $sort === $default ? $this : $this->sort($default, $allowed, $default);
        }

        $this->query->orderBy($allowed[$key], $direction);

        // Stable pagination when many rows share the same sort value.
        $this->query->orderBy($this->query->getModel()->getQualifiedKeyName(), $direction);

        return $this;
    }

    public function paginate(mixed $perPage = null): LengthAwarePaginator
    {
        $max = (int) config('edutech.pagination.max');
        $perPage = (int) ($perPage ?: config('edutech.pagination.default'));

        return $this->query->paginate(min(max($perPage, 1), $max))->withQueryString();
    }
}

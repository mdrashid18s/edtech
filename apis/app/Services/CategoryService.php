<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Cache;

class CategoryService
{
    private const CACHE_KEY = 'categories:active';

    /** Active categories with published course counts (cached: read on every catalogue page). */
    public function active(): Collection
    {
        return Cache::remember(self::CACHE_KEY, now()->addMinutes(10), fn () => Category::query()
            ->active()
            ->withCount(['courses' => fn ($q) => $q->published()])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get());
    }

    public function forget(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}

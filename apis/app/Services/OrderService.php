<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use App\Support\ListQuery;
use App\Support\ViewerScope;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class OrderService
{
    private const SORTS = ['created_at' => 'created_at', 'paid_at' => 'paid_at', 'total' => 'total'];

    /** Student: own orders. Teacher: orders for own courses. */
    public function paginate(array $filters, User $viewer): LengthAwarePaginator
    {
        $query = Order::query()
            ->with(['course', 'batch', 'user', 'booking'])
            ->when($filters['status'] ?? null, fn (Builder $q, string $s) => $q->where('status', $s))
            ->when($filters['course'] ?? null, fn (Builder $q, string $uuid) => $q->whereHas('course', fn ($c) => $c->where('uuid', $uuid)));

        ViewerScope::apply($query, $viewer);

        return ListQuery::for($query)->sort($filters['sort'] ?? null, self::SORTS)->paginate($filters['per_page'] ?? null);
    }

    public function details(Order $order): Order
    {
        return $order->load(['course.teacher', 'batch', 'booking', 'user', 'enrollment', 'payments']);
    }
}

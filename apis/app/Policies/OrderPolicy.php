<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;
use App\Policies\Concerns\OwnsThroughCourse;

class OrderPolicy
{
    use OwnsThroughCourse;

    public function view(User $user, Order $order): bool
    {
        return $this->canSee($user, $order);
    }

    /** Only the buyer can pay for an order. */
    public function pay(User $user, Order $order): bool
    {
        return $user->isStudent() && (int) $order->user_id === (int) $user->getKey();
    }
}

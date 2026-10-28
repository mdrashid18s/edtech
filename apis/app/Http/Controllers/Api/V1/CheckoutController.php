<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Checkout\VerifyPaymentRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CheckoutController extends Controller
{
    public function __construct(private readonly CheckoutService $checkout) {}

    public function initiate(Order $order): JsonResponse
    {
        Gate::authorize('pay', $order);

        return response()->json(['data' => $this->checkout->initiate($order)]);
    }

    public function verify(VerifyPaymentRequest $request, Order $order): OrderResource
    {
        Gate::authorize('pay', $order);

        return new OrderResource($this->checkout->verify(
            $order,
            $request->validated('gateway_order_id'),
            $request->validated('payment_id'),
            $request->validated('signature'),
        ));
    }

    /** Gateway → API, authenticated by HMAC signature of the raw body (no client key). */
    public function webhook(Request $request): JsonResponse
    {
        $this->checkout->handleWebhook($request->getContent(), (string) $request->header('X-Razorpay-Signature', ''));

        return response()->json(['status' => 'ok']);
    }
}

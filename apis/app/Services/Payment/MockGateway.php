<?php

namespace App\Services\Payment;

use App\Models\Order;
use Illuminate\Support\Str;

/**
 * Local development gateway. Behaves like Razorpay (HMAC-signed results) so
 * the real verification path is exercised. Refused in production by
 * PaymentManager.
 */
class MockGateway implements PaymentGateway
{
    public function __construct(private readonly string $secret) {}

    public function name(): string
    {
        return 'mock';
    }

    public function createOrder(Order $order): string
    {
        return 'mock_order_'.Str::random(20);
    }

    public function checkoutOptions(Order $order, string $gatewayOrderId): array
    {
        $paymentId = 'mock_pay_'.Str::random(20);

        return [
            'key' => 'mock',
            'order_id' => $gatewayOrderId,
            // The "gateway" result the browser would normally receive.
            'mock' => [
                'payment_id' => $paymentId,
                'signature' => hash_hmac('sha256', $gatewayOrderId.'|'.$paymentId, $this->secret),
            ],
        ];
    }

    public function verifyPayment(string $gatewayOrderId, string $paymentId, string $signature): bool
    {
        return hash_equals(hash_hmac('sha256', $gatewayOrderId.'|'.$paymentId, $this->secret), $signature);
    }

    public function verifyWebhook(string $rawBody, string $signature): bool
    {
        return hash_equals(hash_hmac('sha256', $rawBody, $this->secret), $signature);
    }
}

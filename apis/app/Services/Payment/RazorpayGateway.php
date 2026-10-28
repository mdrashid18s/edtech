<?php

namespace App\Services\Payment;

use App\Exceptions\BusinessException;
use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RazorpayGateway implements PaymentGateway
{
    public function __construct(private readonly array $config) {}

    public function name(): string
    {
        return 'razorpay';
    }

    public function createOrder(Order $order): string
    {
        $response = Http::withBasicAuth($this->config['key_id'], $this->config['key_secret'])
            ->acceptJson()
            ->timeout(15)
            ->retry(2, 300, throw: false)
            ->post($this->config['base_url'].'/orders', [
                'amount' => $order->totalInMinorUnits(),
                'currency' => $order->currency,
                'receipt' => $order->order_number,
                'notes' => ['order' => $order->uuid],
            ]);

        if (! $response->successful() || ! $response->json('id')) {
            Log::error('Razorpay order creation failed', ['order' => $order->order_number, 'status' => $response->status()]);
            throw BusinessException::make('gateway_unavailable', 'Payment service is unavailable. Please try again shortly.', 503);
        }

        return $response->json('id');
    }

    public function checkoutOptions(Order $order, string $gatewayOrderId): array
    {
        return [
            'key' => $this->config['key_id'],
            'order_id' => $gatewayOrderId,
        ];
    }

    public function verifyPayment(string $gatewayOrderId, string $paymentId, string $signature): bool
    {
        $expected = hash_hmac('sha256', $gatewayOrderId.'|'.$paymentId, (string) $this->config['key_secret']);

        // Constant-time comparison (timing attack safe).
        return hash_equals($expected, $signature);
    }

    public function verifyWebhook(string $rawBody, string $signature): bool
    {
        $secret = (string) $this->config['webhook_secret'];
        if ($secret === '' || $signature === '') {
            return false;
        }

        return hash_equals(hash_hmac('sha256', $rawBody, $secret), $signature);
    }
}

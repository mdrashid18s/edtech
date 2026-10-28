<?php

namespace App\Services\Payment;

use App\Models\Order;

interface PaymentGateway
{
    public function name(): string;

    /** Create the order on the gateway side; returns the gateway order id. */
    public function createOrder(Order $order): string;

    /** Data the browser needs to open the gateway checkout (never secrets). */
    public function checkoutOptions(Order $order, string $gatewayOrderId): array;

    /** Verify the signature the browser sends back after payment. */
    public function verifyPayment(string $gatewayOrderId, string $paymentId, string $signature): bool;

    /** Verify a server-to-server webhook using its raw body. */
    public function verifyWebhook(string $rawBody, string $signature): bool;
}

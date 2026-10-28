<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Exceptions\BusinessException;
use App\Models\Order;
use App\Models\Payment;
use App\Services\Payment\PaymentGateway;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Payment of an order.
 *
 * Browser callback (verify) and gateway webhook both end in capture(), so the
 * order is paid exactly once whichever arrives first. The amount is always
 * our own order total — never a value sent by the client.
 */
class CheckoutService
{
    public function __construct(
        private readonly PaymentGateway $gateway,
        private readonly BookingService $bookings,
        private readonly EnrollmentService $enrollments,
        private readonly AuditService $audit,
    ) {}

    public function initiate(Order $order): array
    {
        $order->loadMissing(['booking', 'course', 'user']);
        $this->assertPayable($order);

        $payment = $order->payments()
            ->where('gateway', $this->gateway->name())
            ->where('status', PaymentStatus::Created->value)
            ->where('amount', $order->total)
            ->latest('id')
            ->first();

        if (! $payment) {
            $payment = new Payment;
            $payment->forceFill([
                'order_id' => $order->getKey(),
                'gateway' => $this->gateway->name(),
                'gateway_order_id' => $this->gateway->createOrder($order),
                'amount' => $order->total,
                'currency' => $order->currency,
                'status' => PaymentStatus::Created,
            ])->save();
        }

        $this->audit->log('payment.initiated', $order, ['gateway_order_id' => $payment->gateway_order_id]);

        return [
            'gateway' => $this->gateway->name(),
            ...$this->gateway->checkoutOptions($order, $payment->gateway_order_id),
            'amount' => $order->totalInMinorUnits(),
            'currency' => $order->currency,
            'name' => config('app.name'),
            'description' => $order->course->title,
            'prefill' => [
                'name' => $order->user->name,
                'email' => $order->user->email,
                'contact' => $order->user->phone,
            ],
            'expires_at' => $order->booking->expires_at?->toIso8601String(),
        ];
    }

    public function verify(Order $order, string $gatewayOrderId, string $paymentId, string $signature): Order
    {
        /** @var Payment|null $payment */
        $payment = $order->payments()->where('gateway_order_id', $gatewayOrderId)->first();

        if (! $payment) {
            $this->audit->log('payment.unknown_order', $order, ['gateway_order_id' => $gatewayOrderId]);
            throw BusinessException::make('payment_invalid', 'Payment could not be verified.');
        }

        if (! $this->gateway->verifyPayment($gatewayOrderId, $paymentId, $signature)) {
            $this->markFailed($payment, 'signature_mismatch', 'Signature verification failed');
            $this->audit->log('payment.signature_invalid', $order, ['gateway_order_id' => $gatewayOrderId]);
            throw BusinessException::make('payment_invalid', 'Payment could not be verified.');
        }

        $this->capture($payment, $paymentId);

        return $order->refresh()->load(['course', 'batch', 'booking', 'enrollment']);
    }

    public function handleWebhook(string $rawBody, string $signature): void
    {
        if (! $this->gateway->verifyWebhook($rawBody, $signature)) {
            $this->audit->log('payment.webhook_rejected');
            throw BusinessException::make('invalid_signature', 'Invalid signature.', 400);
        }

        $event = json_decode($rawBody, true, 32, JSON_THROW_ON_ERROR);
        $entity = Arr::get($event, 'payload.payment.entity', []);
        $payment = Payment::query()->where('gateway_order_id', $entity['order_id'] ?? '')->first();

        if (! $payment) {
            return;
        }

        match ($event['event'] ?? null) {
            'payment.captured', 'order.paid' => $this->captureFromWebhook($payment, $entity),
            'payment.failed' => $this->markFailed($payment, $entity['error_code'] ?? 'failed', $entity['error_description'] ?? null),
            default => null,
        };
    }

    private function captureFromWebhook(Payment $payment, array $entity): void
    {
        $order = $payment->order;
        if ((int) ($entity['amount'] ?? -1) !== $order->totalInMinorUnits()) {
            $this->audit->log('payment.amount_mismatch', $order, ['received' => $entity['amount'] ?? null]);

            return;
        }

        $this->capture($payment, (string) $entity['id'], $entity['method'] ?? null, Arr::only($entity, ['id', 'method', 'status', 'amount', 'currency', 'created_at']));
    }

    private function capture(Payment $payment, string $paymentId, ?string $method = null, array $payload = []): void
    {
        DB::transaction(function () use ($payment, $paymentId, $method, $payload) {
            $order = Order::query()->whereKey($payment->order_id)->lockForUpdate()->firstOrFail();
            $payment = Payment::query()->whereKey($payment->getKey())->lockForUpdate()->firstOrFail();

            if ($payment->status === PaymentStatus::Captured) {
                return; // already processed — idempotent
            }

            $payment->forceFill([
                'gateway_payment_id' => $paymentId,
                'status' => PaymentStatus::Captured,
                'method' => $method,
                'payload' => $payload ?: null,
                'captured_at' => now(),
            ])->save();

            if ($order->status === OrderStatus::Paid) {
                $this->audit->log('payment.duplicate', $order, ['payment' => $payment->uuid]);

                return;
            }

            try {
                $seatSecured = $this->bookings->confirmForPayment($order->booking()->lockForUpdate()->firstOrFail());
            } catch (UniqueConstraintViolationException) {
                $seatSecured = false; // student re-booked the same batch meanwhile
            }

            if (! $seatSecured) {
                $order->forceFill(['status' => OrderStatus::RefundPending])->save();
                $this->audit->log('payment.refund_required', $order, ['reason' => 'seat_unavailable']);

                return;
            }

            $order->forceFill(['status' => OrderStatus::Paid, 'paid_at' => now()])->save();
            $this->enrollments->enrolFromOrder($order);
            $this->audit->log('payment.captured', $order, ['payment' => $payment->uuid], $order->user);
        });
    }

    private function markFailed(Payment $payment, string $code, ?string $description): void
    {
        if ($payment->status === PaymentStatus::Captured) {
            return;
        }

        $payment->forceFill([
            'status' => PaymentStatus::Failed,
            'error_code' => mb_substr($code, 0, 60),
            'error_description' => $description ? mb_substr($description, 0, 255) : null,
        ])->save();

        $payment->order()->where('status', OrderStatus::Pending->value)->update(['status' => OrderStatus::Failed->value]);
    }

    private function assertPayable(Order $order): void
    {
        if ($order->status === OrderStatus::Paid) {
            throw BusinessException::make('already_paid', 'This order is already paid.', 409);
        }
        if (! $order->status->isPayable() || ! $order->booking->isHeld()) {
            throw BusinessException::make('order_closed', 'This order can no longer be paid. Please book again.', 410);
        }
        if ($order->booking->holdHasLapsed()) {
            throw BusinessException::make('hold_expired', 'Your seat hold has expired. Please book again.', 410);
        }
    }
}

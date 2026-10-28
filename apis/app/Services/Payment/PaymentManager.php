<?php

namespace App\Services\Payment;

use InvalidArgumentException;
use RuntimeException;

/**
 * Builds the configured gateway. Fails closed: a missing secret or the mock
 * driver in production stops the app instead of accepting unsigned payments.
 */
final class PaymentManager
{
    public static function make(): PaymentGateway
    {
        $driver = config('edutech.payment.driver');

        return match ($driver) {
            'razorpay' => new RazorpayGateway(self::razorpayConfig()),
            'mock' => self::mock(),
            default => throw new InvalidArgumentException("Unknown payment driver [{$driver}]."),
        };
    }

    private static function razorpayConfig(): array
    {
        $config = config('edutech.payment.razorpay');
        if (empty($config['key_id']) || empty($config['key_secret'])) {
            throw new RuntimeException('Razorpay keys are not configured.');
        }

        return $config;
    }

    private static function mock(): MockGateway
    {
        if (app()->isProduction()) {
            throw new RuntimeException('The mock payment driver cannot be used in production.');
        }

        return new MockGateway((string) config('edutech.payment.mock.secret'));
    }
}

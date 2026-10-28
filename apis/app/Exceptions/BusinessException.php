<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * A rule of the domain was broken (sold out, hold expired, already enrolled…).
 * Safe to show to the user: the message is written for humans and never
 * contains internals.
 */
class BusinessException extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly string $errorCode = 'business_rule',
        public readonly int $status = 422,
    ) {
        parent::__construct($message);
    }

    public static function make(string $errorCode, string $message, int $status = 422): self
    {
        return new self($message, $errorCode, $status);
    }

    public function render(): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            'code' => $this->errorCode,
        ], $this->status);
    }
}

<?php

namespace App\Http\Requests\Checkout;

use App\Http\Requests\ApiRequest;

class VerifyPaymentRequest extends ApiRequest
{
    public function rules(): array
    {
        return [
            'gateway_order_id' => ['required', 'string', 'max:64', 'regex:/^[A-Za-z0-9_]+$/'],
            'payment_id' => ['required', 'string', 'max:64', 'regex:/^[A-Za-z0-9_]+$/'],
            'signature' => ['required', 'string', 'size:64', 'regex:/^[a-f0-9]+$/'],
        ];
    }
}

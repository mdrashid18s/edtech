<?php

namespace App\Http\Requests\Booking;

use App\Http\Requests\ApiRequest;

class CancelBookingRequest extends ApiRequest
{
    protected array $plainText = ['reason'];

    public function rules(): array
    {
        return [
            'reason' => ['sometimes', 'nullable', 'string', 'max:191'],
        ];
    }
}

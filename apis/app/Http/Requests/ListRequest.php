<?php

namespace App\Http\Requests;

/**
 * Query-string filters shared by every list endpoint. Values are validated
 * here; which filters a list actually honours is decided by its service.
 */
class ListRequest extends ApiRequest
{
    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'nullable', 'string', 'alpha_dash', 'max:30'],
            'category' => ['sometimes', 'nullable', 'string', 'alpha_dash', 'max:120'],
            'course' => ['sometimes', 'nullable', 'uuid'],
            'level' => ['sometimes', 'nullable', 'string', 'alpha_dash', 'max:30'],
            'mode' => ['sometimes', 'nullable', 'string', 'alpha_dash', 'max:30'],
            'price' => ['sometimes', 'nullable', 'in:free,paid'],
            'featured' => ['sometimes', 'boolean'],
            'sort' => ['sometimes', 'nullable', 'string', 'regex:/^-?[a-z_]{1,30}$/'],
            'page' => ['sometimes', 'integer', 'min:1', 'max:10000'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:'.config('edutech.pagination.max')],
        ];
    }
}

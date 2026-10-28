<?php

namespace App\Http\Requests\Course;

use App\Enums\BatchStatus;
use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

class BatchRequest extends ApiRequest
{
    protected array $plainText = ['name', 'schedule', 'venue'];

    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'name' => [$required, 'string', 'min:2', 'max:120'],
            'start_date' => [$required, 'date_format:Y-m-d', $this->isMethod('post') ? 'after_or_equal:today' : 'date'],
            'end_date' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'after_or_equal:start_date'],
            'schedule' => ['sometimes', 'nullable', 'string', 'max:120'],
            'start_time' => ['sometimes', 'nullable', 'date_format:H:i'],
            'end_time' => ['sometimes', 'nullable', 'date_format:H:i', 'after:start_time'],
            'venue' => ['sometimes', 'nullable', 'string', 'max:191'],
            'total_seats' => [$required, 'integer', 'min:1', 'max:5000'],
            'status' => ['sometimes', Rule::enum(BatchStatus::class)],
        ];
    }
}

<?php

namespace App\Http\Requests\Enrollment;

use App\Enums\EnrollmentStatus;
use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

class UpdateEnrollmentRequest extends ApiRequest
{
    public function rules(): array
    {
        return [
            'status' => ['sometimes', Rule::enum(EnrollmentStatus::class)->only([EnrollmentStatus::Active, EnrollmentStatus::Completed])],
            'progress_percent' => ['sometimes', 'integer', 'min:0', 'max:100'],
        ];
    }
}

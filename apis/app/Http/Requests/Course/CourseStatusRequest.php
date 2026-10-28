<?php

namespace App\Http\Requests\Course;

use App\Enums\CourseStatus;
use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

class CourseStatusRequest extends ApiRequest
{
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(CourseStatus::class)],
        ];
    }
}

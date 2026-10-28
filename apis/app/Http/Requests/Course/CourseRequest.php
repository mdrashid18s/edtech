<?php

namespace App\Http\Requests\Course;

use App\Enums\CourseLevel;
use App\Enums\CourseMode;
use App\Http\Requests\ApiRequest;
use Illuminate\Validation\Rule;

/**
 * One request class for create (POST) and update (PUT/PATCH): on update every
 * field becomes optional.
 */
class CourseRequest extends ApiRequest
{
    protected array $plainText = ['title', 'short_description', 'description', 'language', 'what_you_learn', 'requirements'];

    public function rules(): array
    {
        $required = $this->isMethod('post') ? 'required' : 'sometimes';

        return [
            'title' => [$required, 'string', 'min:5', 'max:180'],
            'short_description' => [$required, 'string', 'min:20', 'max:300'],
            'description' => [$required, 'string', 'min:50', 'max:20000'],
            'category_id' => ['sometimes', 'nullable', 'integer', Rule::exists('categories', 'id')->where('is_active', true)],
            'level' => [$required, Rule::enum(CourseLevel::class)],
            'mode' => [$required, Rule::enum(CourseMode::class)],
            'language' => ['sometimes', 'string', 'max:40'],
            'duration_hours' => ['sometimes', 'integer', 'min:0', 'max:5000'],
            'price' => [$required, 'numeric', 'decimal:0,2', 'min:0', 'max:9999999'],
            'sale_price' => ['sometimes', 'nullable', 'numeric', 'decimal:0,2', 'min:0', 'lte:price'],
            'what_you_learn' => ['sometimes', 'array', 'max:20'],
            'what_you_learn.*' => ['string', 'max:200'],
            'requirements' => ['sometimes', 'array', 'max:20'],
            'requirements.*' => ['string', 'max:200'],
            'is_featured' => ['sometimes', 'boolean'],
        ];
    }

    protected function prepareForValidation(): void
    {
        parent::prepareForValidation();

        // `lte:price` on update needs the stored price when only sale_price is sent.
        if ($this->has('sale_price') && ! $this->has('price') && $this->route('course')) {
            $this->merge(['price' => $this->route('course')->price]);
        }
    }
}

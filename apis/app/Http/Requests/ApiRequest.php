<?php

namespace App\Http\Requests;

use App\Enums\Portal;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Base for every request.
 *
 * Fields listed in $plainText are stripped of HTML before validation (stored
 * XSS defence in depth — React escapes output too). Controllers only ever use
 * $request->validated(), so unknown fields are dropped (mass assignment).
 */
abstract class ApiRequest extends FormRequest
{
    /** @var list<string> */
    protected array $plainText = [];

    /** Authorization is done by route middleware and policies. */
    public function authorize(): bool
    {
        return true;
    }

    public function portal(): Portal
    {
        return $this->attributes->get('portal');
    }

    protected function prepareForValidation(): void
    {
        $clean = [];
        foreach ($this->plainText as $field) {
            $value = $this->input($field);
            if (is_string($value)) {
                $clean[$field] = trim(strip_tags($value));
            } elseif (is_array($value)) {
                $clean[$field] = array_values(array_filter(array_map(
                    fn ($item) => is_string($item) ? trim(strip_tags($item)) : null,
                    $value,
                ), fn ($item) => $item !== null && $item !== ''));
            }
        }

        if ($clean) {
            $this->merge($clean);
        }
    }
}

<?php

namespace App\Http\Requests;

/**
 * Shared by avatar and course thumbnail uploads. SVG is deliberately not
 * allowed (it can carry script).
 */
class ImageUploadRequest extends ApiRequest
{
    public function rules(): array
    {
        return [
            'image' => [
                'required',
                'file',
                'image:allow_svg=false',
                'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:'.config('edutech.uploads.max_image_kb'),
                'dimensions:min_width=100,min_height=100,max_width=4000,max_height=4000',
            ],
        ];
    }
}

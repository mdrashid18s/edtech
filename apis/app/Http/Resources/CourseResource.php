<?php

namespace App\Http\Resources;

use App\Services\PricingService;
use App\Services\UploadService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One resource for the public catalogue and the teacher panel. Management-only
 * fields (status, revenue, counts) appear only when the service loaded them.
 *
 * @mixin \App\Models\Course
 */
class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'slug' => $this->slug,
            'title' => $this->title,
            'short_description' => $this->short_description,
            'description' => $this->description,
            'thumbnail_url' => UploadService::url($this->thumbnail_path),
            'level' => $this->level->value,
            'mode' => $this->mode->value,
            'language' => $this->language,
            'duration_hours' => $this->duration_hours,
            'price' => $this->price,
            'sale_price' => $this->sale_price,
            'effective_price' => $this->effectivePrice(),
            'currency' => $this->currency,
            'pricing' => app(PricingService::class)->quote($this->resource),
            'what_you_learn' => $this->what_you_learn ?? [],
            'requirements' => $this->requirements ?? [],
            'is_featured' => $this->is_featured,
            'status' => $this->status->value,
            'published_at' => $this->published_at?->toIso8601String(),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'teacher' => new TeacherResource($this->whenLoaded('teacher')),
            'batches' => BatchResource::collection($this->whenLoaded('batches')),
            'students_count' => $this->whenCounted('students_count'),
            'batches_count' => $this->whenCounted('batches'),
            'next_batch_date' => $this->whenHas('next_batch_date'),
            'revenue' => $this->whenHas('revenue', fn () => number_format((float) $this->revenue, 2, '.', '')),
            'category_id' => $this->category_id,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}

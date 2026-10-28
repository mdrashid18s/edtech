<?php

namespace App\Http\Resources;

use App\Services\UploadService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Enrollment */
class EnrollmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'status' => $this->status->value,
            'progress_percent' => $this->progress_percent,
            'enrolled_at' => $this->enrolled_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'course' => $this->whenLoaded('course', fn () => [
                'id' => $this->course->uuid,
                'title' => $this->course->title,
                'slug' => $this->course->slug,
                'mode' => $this->course->mode->value,
                'thumbnail_url' => UploadService::url($this->course->thumbnail_path),
                'teacher' => $this->course->relationLoaded('teacher') ? $this->course->teacher->name : null,
            ]),
            'batch' => new BatchResource($this->whenLoaded('batch')),
            'student' => $this->when(
                $request->user()?->isTeacher() && $this->relationLoaded('user'),
                fn () => ['id' => $this->user->uuid, 'name' => $this->user->name, 'email' => $this->user->email, 'phone' => $this->user->phone],
            ),
        ];
    }
}

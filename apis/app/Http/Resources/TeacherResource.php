<?php

namespace App\Http\Resources;

use App\Services\UploadService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public view of a teacher: no email, phone or login data.
 *
 * @mixin \App\Models\User
 */
class TeacherResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'name' => $this->name,
            'headline' => $this->profile?->headline,
            'bio' => $this->profile?->bio,
            'avatar_url' => UploadService::url($this->profile?->avatar_path),
        ];
    }
}

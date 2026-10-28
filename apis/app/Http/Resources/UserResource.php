<?php

namespace App\Http\Resources;

use App\Services\UploadService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\User */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $profile = $this->whenLoaded('profile');

        return [
            'id' => $this->uuid,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role->value,
            'status' => $this->status->value,
            'avatar_url' => UploadService::url($this->profile?->avatar_path),
            'profile' => $this->when($profile && $profile->exists, fn () => [
                'headline' => $profile->headline,
                'bio' => $profile->bio,
                'date_of_birth' => $profile->date_of_birth?->toDateString(),
                'gender' => $profile->gender,
                'qualification' => $profile->qualification,
                'address_line' => $profile->address_line,
                'city' => $profile->city,
                'state' => $profile->state,
                'country' => $profile->country,
                'postal_code' => $profile->postal_code,
            ]),
            'enrollments_count' => $this->whenCounted('enrollments'),
            'last_login_at' => $this->last_login_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}

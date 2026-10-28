<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\CourseBatch */
class BatchResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'name' => $this->name,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'schedule' => $this->schedule,
            'start_time' => $this->start_time ? substr($this->start_time, 0, 5) : null,
            'end_time' => $this->end_time ? substr($this->end_time, 0, 5) : null,
            'venue' => $this->venue,
            'total_seats' => $this->total_seats,
            'booked_seats' => $this->booked_seats,
            'seats_left' => $this->seatsLeft(),
            'is_bookable' => $this->isBookable(),
            'status' => $this->status->value,
            'enrolled_count' => $this->whenCounted('enrolled_count'),
            'course' => new CourseResource($this->whenLoaded('course')),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\SeatBooking */
class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'reference' => $this->reference,
            'status' => $this->holdHasLapsed() ? 'expired' : $this->status->value,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'confirmed_at' => $this->confirmed_at?->toIso8601String(),
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'cancel_reason' => $this->cancel_reason,
            'created_at' => $this->created_at?->toIso8601String(),
            'course' => $this->whenLoaded('course', fn () => [
                'id' => $this->course->uuid,
                'title' => $this->course->title,
                'slug' => $this->course->slug,
            ]),
            'batch' => new BatchResource($this->whenLoaded('batch')),
            'order' => $this->whenLoaded('order', fn () => $this->order ? [
                'id' => $this->order->uuid,
                'order_number' => $this->order->order_number,
                'status' => $this->order->status->value,
                'total' => $this->order->total,
                'currency' => $this->order->currency,
            ] : null),
            // Student details are shown to the teacher who owns the course only.
            'student' => $this->when(
                $request->user()?->isTeacher() && $this->relationLoaded('user'),
                fn () => ['id' => $this->user->uuid, 'name' => $this->user->name, 'email' => $this->user->email, 'phone' => $this->user->phone],
            ),
        ];
    }
}

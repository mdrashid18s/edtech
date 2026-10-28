<?php

namespace App\Http\Resources;

use App\Services\UploadService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'order_number' => $this->order_number,
            'status' => $this->status->value,
            'subtotal' => $this->subtotal,
            'discount' => $this->discount,
            'tax' => $this->tax,
            'total' => $this->total,
            'currency' => $this->currency,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'course' => $this->whenLoaded('course', fn () => [
                'id' => $this->course->uuid,
                'title' => $this->course->title,
                'slug' => $this->course->slug,
                'thumbnail_url' => UploadService::url($this->course->thumbnail_path),
                'teacher' => $this->course->relationLoaded('teacher') ? $this->course->teacher->name : null,
            ]),
            'batch' => new BatchResource($this->whenLoaded('batch')),
            'booking' => $this->whenLoaded('booking', fn () => [
                'id' => $this->booking->uuid,
                'reference' => $this->booking->reference,
                'status' => $this->booking->holdHasLapsed() ? 'expired' : $this->booking->status->value,
                'expires_at' => $this->booking->expires_at?->toIso8601String(),
            ]),
            'enrollment_id' => $this->whenLoaded('enrollment', fn () => $this->enrollment?->uuid),
            'payments' => $this->whenLoaded('payments', fn () => $this->payments->map(fn ($p) => [
                'id' => $p->uuid,
                'gateway' => $p->gateway,
                'status' => $p->status->value,
                'method' => $p->method,
                'amount' => $p->amount,
                'captured_at' => $p->captured_at?->toIso8601String(),
            ])),
            'student' => $this->when(
                $request->user()?->isTeacher() && $this->relationLoaded('user'),
                fn () => ['id' => $this->user->uuid, 'name' => $this->user->name, 'email' => $this->user->email],
            ),
        ];
    }
}

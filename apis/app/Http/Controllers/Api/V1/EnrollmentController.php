<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Enrollment\UpdateEnrollmentRequest;
use App\Http\Requests\ListRequest;
use App\Http\Resources\EnrollmentResource;
use App\Models\Enrollment;
use App\Services\EnrollmentService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class EnrollmentController extends Controller
{
    public function __construct(private readonly EnrollmentService $enrollments) {}

    public function index(ListRequest $request): AnonymousResourceCollection
    {
        return EnrollmentResource::collection($this->enrollments->paginate($request->validated(), $request->user()));
    }

    public function update(UpdateEnrollmentRequest $request, Enrollment $enrollment): EnrollmentResource
    {
        Gate::authorize('update', $enrollment);

        return new EnrollmentResource($this->enrollments->update($enrollment, $request->validated()));
    }
}

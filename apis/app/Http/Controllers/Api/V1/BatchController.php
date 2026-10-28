<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Course\BatchRequest;
use App\Http\Resources\BatchResource;
use App\Models\Course;
use App\Models\CourseBatch;
use App\Services\BatchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class BatchController extends Controller
{
    public function __construct(private readonly BatchService $batches) {}

    public function index(Course $course): AnonymousResourceCollection
    {
        Gate::authorize('manage', $course);

        return BatchResource::collection($this->batches->forCourse($course));
    }

    public function store(BatchRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('manage', $course);

        return (new BatchResource($this->batches->create($course, $request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(BatchRequest $request, CourseBatch $batch): BatchResource
    {
        Gate::authorize('manage', $batch);

        return new BatchResource($this->batches->update($batch, $request->validated()));
    }

    public function destroy(CourseBatch $batch): JsonResponse
    {
        Gate::authorize('manage', $batch);
        $this->batches->delete($batch);

        return response()->json(['message' => 'Batch deleted.']);
    }
}

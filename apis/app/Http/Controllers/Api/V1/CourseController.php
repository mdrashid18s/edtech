<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\CourseStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Course\CourseRequest;
use App\Http\Requests\Course\CourseStatusRequest;
use App\Http\Requests\ImageUploadRequest;
use App\Http\Requests\ListRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use App\Services\CourseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

/**
 * Public catalogue (index/show) and teacher management (manage*) share the
 * same CourseService calls — only the parameters differ.
 */
class CourseController extends Controller
{
    public function __construct(private readonly CourseService $courses) {}

    public function index(ListRequest $request): AnonymousResourceCollection
    {
        return CourseResource::collection($this->courses->paginate($request->validated()));
    }

    public function show(Course $course): CourseResource
    {
        return new CourseResource($this->courses->findPublished($course));
    }

    public function manageIndex(ListRequest $request): AnonymousResourceCollection
    {
        return CourseResource::collection($this->courses->paginate($request->validated(), $request->user()));
    }

    public function manageShow(Course $course): CourseResource
    {
        Gate::authorize('manage', $course);

        return new CourseResource($this->courses->withDetails($course));
    }

    public function store(CourseRequest $request): JsonResponse
    {
        return (new CourseResource($this->courses->create($request->user(), $request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(CourseRequest $request, Course $course): CourseResource
    {
        Gate::authorize('manage', $course);

        return new CourseResource($this->courses->update($course, $request->validated()));
    }

    public function status(CourseStatusRequest $request, Course $course): CourseResource
    {
        Gate::authorize('manage', $course);

        return new CourseResource($this->courses->changeStatus($course, CourseStatus::from($request->validated('status'))));
    }

    public function thumbnail(ImageUploadRequest $request, Course $course): CourseResource
    {
        Gate::authorize('manage', $course);

        return new CourseResource($this->courses->updateThumbnail($course, $request->file('image')));
    }

    public function destroy(Course $course): JsonResponse
    {
        Gate::authorize('manage', $course);
        $this->courses->delete($course);

        return response()->json(['message' => 'Course deleted.']);
    }
}

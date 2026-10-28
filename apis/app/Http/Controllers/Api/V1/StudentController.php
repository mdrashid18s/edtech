<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListRequest;
use App\Http\Resources\UserResource;
use App\Services\StudentService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StudentController extends Controller
{
    public function __construct(private readonly StudentService $students) {}

    public function index(ListRequest $request): AnonymousResourceCollection
    {
        return UserResource::collection($this->students->paginate($request->validated(), $request->user()));
    }
}

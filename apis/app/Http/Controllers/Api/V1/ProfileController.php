<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ImageUploadRequest;
use App\Http\Requests\Profile\ChangePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use App\Services\ProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __construct(
        private readonly ProfileService $profiles,
        private readonly AuthService $auth,
    ) {}

    public function show(Request $request): UserResource
    {
        return new UserResource($this->profiles->show($request->user()));
    }

    public function update(UpdateProfileRequest $request): UserResource
    {
        return new UserResource($this->profiles->update($request->user(), $request->validated()));
    }

    public function avatar(ImageUploadRequest $request): UserResource
    {
        return new UserResource($this->profiles->updateAvatar($request->user(), $request->file('image')));
    }

    /** Returns a fresh token: every other session is revoked. */
    public function password(ChangePasswordRequest $request): JsonResponse
    {
        $session = $this->auth->changePassword($request->user(), $request->validated('current_password'), $request->validated('password'));

        return response()->json([
            'message' => 'Password updated. Other devices have been signed out.',
            'token' => $session['token'],
            'expires_at' => $session['expires_at'],
        ]);
    }
}

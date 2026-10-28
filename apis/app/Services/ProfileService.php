<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/**
 * Profile of the signed-in user — the same code for students and teachers.
 */
class ProfileService
{
    private const USER_FIELDS = ['name', 'phone'];

    public function __construct(
        private readonly AuditService $audit,
        private readonly UploadService $uploads,
    ) {}

    public function show(User $user): User
    {
        $user->profile()->firstOrCreate();

        return $user->load('profile');
    }

    public function update(User $user, array $data): User
    {
        DB::transaction(function () use ($user, $data) {
            $user->fill(Arr::only($data, self::USER_FIELDS))->save();
            $user->profile()->updateOrCreate([], Arr::except($data, self::USER_FIELDS));
        });

        $this->audit->log('profile.updated', $user, ['fields' => array_keys($data)]);

        return $user->load('profile');
    }

    public function updateAvatar(User $user, UploadedFile $file): User
    {
        $profile = $user->profile()->firstOrCreate();
        $path = $this->uploads->replaceImage($file, 'avatars', $profile->avatar_path);
        $profile->forceFill(['avatar_path' => $path])->save();

        return $user->load('profile');
    }
}

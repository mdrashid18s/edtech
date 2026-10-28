<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

/**
 * Teachers cannot self-register through any portal; they are created here
 * by someone with server access.
 */
class CreateTeacher extends Command
{
    protected $signature = 'edutech:create-teacher {email} {name}';

    protected $description = 'Create a teacher account for the admin panel';

    public function handle(): int
    {
        $password = $this->secret('Password (min 8, mixed case, number, symbol)');

        $validator = Validator::make(
            ['email' => $this->argument('email'), 'name' => $this->argument('name'), 'password' => $password],
            [
                'email' => ['required', 'email:rfc', 'max:191', 'unique:users,email'],
                'name' => ['required', 'string', 'max:120'],
                'password' => ['required', Password::defaults()],
            ],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = new User(['name' => $this->argument('name'), 'email' => Str::lower($this->argument('email')), 'password' => $password]);
        $user->forceFill(['role' => UserRole::Teacher, 'status' => UserStatus::Active, 'email_verified_at' => now(), 'password_changed_at' => now()])->save();
        $user->profile()->create();

        $this->info("Teacher {$user->email} created.");

        return self::SUCCESS;
    }
}

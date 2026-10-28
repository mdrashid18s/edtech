<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * Append-only audit trail for security events (logins, failures, lockouts)
 * and money/seat changes. Secrets are stripped before anything is stored.
 */
class AuditService
{
    private const SECRET_KEYS = ['password', 'password_confirmation', 'current_password', 'token', 'signature', 'key_secret'];

    public function __construct(private readonly Request $request) {}

    public function log(string $action, ?Model $subject = null, array $meta = [], ?User $user = null): void
    {
        $log = new AuditLog;
        $log->forceFill([
            'user_id' => ($user ?? $this->request->user())?->getKey(),
            'action' => $action,
            'auditable_type' => $subject?->getMorphClass(),
            'auditable_id' => $subject?->getKey(),
            'portal' => $this->request->attributes->get('portal')?->value,
            'ip_address' => $this->request->ip(),
            'user_agent' => Str::limit((string) $this->request->userAgent(), 250, ''),
            'meta' => $meta ? Arr::except($meta, self::SECRET_KEYS) : null,
        ])->save();
    }
}

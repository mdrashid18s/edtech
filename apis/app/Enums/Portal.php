<?php

namespace App\Enums;

use App\Enums\Concerns\HasValues;

/**
 * The Next.js server that is calling the API (identified by its client key).
 */
enum Portal: string
{
    use HasValues;

    case Frontend = 'frontend';
    case Backend = 'backend';

    public function allowedRole(): UserRole
    {
        return UserRole::from(config("edutech.portal_roles.{$this->value}"));
    }

    public function tokenTtlMinutes(): int
    {
        return (int) config("edutech.auth.token_ttl.{$this->value}");
    }
}

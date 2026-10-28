# EduTech

Course enrollment platform: students browse courses, **book a seat in a batch**, pay, and get enrolled. Teachers manage everything from an admin dashboard.

| Folder | What | Tech | Port (dev) |
|---|---|---|---|
| `frontend/` | Student website (home, catalogue, course page, seat booking, checkout, register/login, student profile) | Next.js 16, React 19, Tailwind 4 | 3010 |
| `backend/` | Teacher admin panel (dashboard, courses, batches, bookings, enrollments, students, orders) | Next.js 16, same theme | 3011 |
| `apis/` | All business logic + REST API + auth | Laravel 12, Sanctum 4, MariaDB/MySQL | 8010 |
| `shared/` | Code used by **both** Next apps: API client, types, validation, session, security, UI, forms | TypeScript package `@edutech/shared` | – |

> Ports 3000–3002 and 8000 are already used by other projects on this machine, so EduTech uses 3010 / 3011 / 8010.

## Run it locally

Prerequisites: XAMPP (PHP 8.2 + MariaDB running), Node 20.9+.

```powershell
# 1) API  (database "edutech" already exists in phpMyAdmin)
cd apis
C:\xampp\php\php.exe artisan migrate:fresh --seed   # schema + demo data
C:\xampp\php\php.exe artisan storage:link
C:\xampp\php\php.exe artisan serve --port=8010
# second terminal: releases unpaid seat holds every minute
C:\xampp\php\php.exe artisan schedule:work

# 2) Web apps (from the repo root)
npm install
npm run dev:frontend    # http://localhost:3010
npm run dev:backend     # http://localhost:3011
```

Demo accounts (seeder, local only):

| Role | Where | Email | Password |
|---|---|---|---|
| Teacher | http://localhost:3011 | teacher@edutech.test | Teacher@123 |
| Student | http://localhost:3010 | student@edutech.test | Student@123 |

New teacher: `php artisan edutech:create-teacher email@x.com "Full Name"` (teachers can never self-register).

`apis/database/edutech.sql` is a phpMyAdmin-importable dump of the seeded database.

Payments run on a **signed mock gateway** locally (`PAYMENT_DRIVER=mock`). For real payments set `PAYMENT_DRIVER=razorpay` and the `RAZORPAY_*` keys in `apis/.env`, and point the Razorpay webhook to `POST /api/v1/webhooks/razorpay`.

## How a request flows

```
Browser ──(httpOnly cookie)──> Next.js server (frontend | backend)
                                   │  X-Client-Key (per portal) + Bearer token
                                   ▼
                              Laravel API ──> MariaDB
```

The browser never talks to Laravel and never sees a token or a key. Each Next server holds its own client key, so the API always knows which portal is calling. **A student can only sign in through the website and a teacher only through the admin panel**, and a token issued for one portal is rejected by the other.

## Code layout & reuse

**Laravel (`apis/app`)**: one class per section.
- `Services/` – all business logic: `AuthService`, `CourseService`, `BatchService`, `BookingService`, `CheckoutService`, `OrderService`, `EnrollmentService`, `DashboardService`, `StudentService`, `ProfileService`, `UploadService`, `PricingService`, `AuditService`, `Payment/*`.
- `Http/Controllers/Api/V1/` – thin controllers, `Http/Requests/` – validation + sanitising, `Http/Resources/` – the only fields that leave the server, `Policies/` – row-level access.
- The same function serves both roles through parameters, for example `CourseService::paginate($filters, ?$teacher)` (public catalogue vs teacher's courses), and `/bookings`, `/orders`, `/enrollments`, `/dashboard` are single endpoints scoped by `Support/ViewerScope`.

**Next.js (`shared/src`)**
- `api/` – `ApiClient` + one class per section (`CourseApi`, `BookingApi`, …); e.g. `courses.list(query, "public" | "manage")`.
- `server/` – `Portal` (config + session + auth guard), `SessionCookie`, `ActionRunner`, shared action handlers `AuthActions` / `ProfileActions`, `createSecurityProxy`, CSP builder.
- `ui/` – design system + forms used by both apps (`LoginForm`, `ProfileForm`, `PasswordForm`, …).
- `styles/theme.css` – one set of design tokens, so the admin panel always matches the site.

Each app only has a `src/lib/portal.ts` (its parameters) and thin `"use server"` wrappers.

## Database (`edutech`)

`users` · `user_profiles` (1:1) · `categories` (self-referencing) · `courses` · `course_batches` · `seat_bookings` · `orders` (1 per booking) · `payments` · `enrollments` · `audit_logs` · `personal_access_tokens` (+ Laravel cache/jobs tables).

- 19 foreign keys, chosen deliberately: `RESTRICT` on anything with financial history, `CASCADE` only for owned rows (profile), `SET NULL` for optional references.
- CHECK constraints: `booked_seats <= total_seats`, `sale_price <= price`, valid dates, `progress <= 100`, non-negative totals.
- Composite indexes for every list/filter path (`courses(status, deleted_at, published_at)`, `seat_bookings(status, expires_at)`, …) plus FULLTEXT search on courses.
- **No double booking, even under concurrency:** seat counters change only under `SELECT … FOR UPDATE`, and a unique index on a generated `active_key` column allows one active seat per student per batch.
- Public ids are UUIDv7. Auto-increment ids never leave the API.

## Security measures

| Threat | Defence |
|---|---|
| SQL injection | Eloquent bindings only; sort columns from a whitelist; LIKE wildcards escaped; FULLTEXT operators stripped |
| XSS | React escaping, HTML stripped from text input server-side, strict **nonce-based CSP** (`strict-dynamic`), no `dangerouslySetInnerHTML` |
| Token theft | Sanctum token lives only in an `httpOnly`, `Secure`, `SameSite=Lax`, `__Host-` cookie on the Next server; tokens expire (7 days student / 8 h teacher) and are revoked on logout and password change |
| CSRF | Server Actions check `Origin`; SameSite cookies; the API is bearer-only with CORS closed |
| Brute force / credential stuffing | Per-IP + per-account rate limits, lockout after 5 failures, audit log of every failure |
| User enumeration | Same error for wrong email or password, constant-time dummy hash, neutral "forgot password" reply |
| IDOR / privilege escalation | Policies on every record; lists scoped to the viewer; role and portal bound into the token; `role` / `status` / `teacher_id` never mass-assignable; the UI shows another user's record as 404, so its existence is never confirmed |
| Payment tampering | Amount always computed server-side; HMAC signature verified with `hash_equals`; idempotent capture; webhook signature + amount check; mock gateway refused in production |
| Race conditions | Row locks + DB unique keys for seats, enrollments and payments |
| File upload attacks | MIME sniffing, no SVG, size and dimension limits, random names, re-encoded with GD (strips EXIF and polyglot payloads) |
| Open redirect | `safeRedirectPath()` allows only same-site relative paths |
| Clickjacking / sniffing | `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, HSTS in production, `Referrer-Policy`, `Permissions-Policy` |
| Information leaks | Generic JSON errors (no stack traces with `APP_DEBUG=false`), no `X-Powered-By`, secrets stripped from audit logs |
| Weak passwords | Argon2id; 8+ chars with mixed case, number and symbol; HaveIBeenPwned check (`CHECK_PWNED_PASSWORDS=true` in production) |

## Production checklist

- `APP_ENV=production`, `APP_DEBUG=false`, new `APP_KEY`, new random `CLIENT_KEY_*` (≥ 32 chars) in both API and app `.env` files.
- HTTPS everywhere. Run the Next apps behind nginx with `proxy_set_header X-Forwarded-For $remote_addr;` and list that proxy in `TRUSTED_PROXIES`.
- A dedicated DB user with only the privileges it needs (not `root`).
- Cron: `* * * * * php artisan schedule:run`.
- `composer audit` and `npm audit` in CI. The current npm warnings come from ESLint's dev-only `braces` dependency, which has no fixed release yet.

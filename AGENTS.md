<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Core Project Rules & Guidelines (MANDATORY)

## 1. NEVER Remove or Replace Existing Animations, UI Features, or Components
- **STRICT RULE**: Existing animations, interactive components, 3D elements (such as `ClientWall` 3D tilted logo wall marquee, `WorkStack`, `TiltCard`, `PointerGlow`, micro-animations), and visual designs must **NEVER** be deleted, stripped out, or replaced with flat/simplified versions.
- When updating copy, text, or integrating new sections/briefs, **ALWAYS** preserve and integrate with the existing animations and rich components.
- Never downgrade high-end interactive designs into basic or static components.
- Keep all visual polish, transitions, tickers, and interactive effects intact across the entire codebase.

## 2. Strict Home Page Section Layout Hierarchy (DO NOT REORDER)
The sections on the home page (`HomeClient.jsx`) must ALWAYS follow this exact order:
1. `<Hero />` — Full-bleed carousel hero with headline, subhead & CTAs
2. `<CapabilitiesTicker />` — Kinetic capabilities ticker strip placed directly beneath the Hero image
3. `<ClientStrip />` — "Trusted by Brands" compact single-row logo marquee strip
4. `<StatsSection />` — "Built to Deliver at Scale" (5+ Years, 80+, 15,000+ Sq. Ft., Domestic & International)
5. `<WhatWeDo />` — "What We Do" 6 core pillars with cards and images
6. `<WorkStack />` & `<OurWork />` — Featured work with video banner and showcase gallery
7. `<WhyBrandBits />` — "Why BrandBits" core differentiators
8. `<ProcessSteps />` — 7-step process from Discover to Dismantle
9. `<Testimonials />` — Client quotes
10. `<WhoWeAre />` — Who We Are company narrative
11. `<TrustedByClients />` — **"Brands We've Worked With"** featuring the full-bleed 25° tilted 3D looping logo wall (`ClientWall`). MUST ALWAYS remain placed directly above `CTASection`.
12. `<CTASection />` — "Planning Your Next Exhibition or Event?" call-to-action banner.

## 3. ALWAYS Keep `out.zip` Updated on Every Build
- **MANDATORY RULE**: Whenever a production build (`npm run build`) is created or updated, `out.zip` in the root workspace MUST ALWAYS be refreshed and updated with the exact contents of the `out/` folder.
- Never hand over or conclude a task involving production build changes without ensuring `out.zip` has been generated and verified with the latest changes.
- Automated via `npm run build`'s `postbuild` script (`scripts/zip-out.cjs`).

## 4. Multi-Tier Architecture & Folder Structure Standard
The project strictly follows a clean enterprise architecture:
1. **Frontend (Public Web)**: Next.js App Router (`src/app/`, `src/components/`, `src/theme/`). High-end UI with luxury dark aesthetic, micro-animations, and full responsiveness.
2. **Logic & API Layer (Laravel & Sanctum)**: Business logic, secure authentication, role-based authorization, rate limiting, and database interactions handled via RESTful endpoints (`/api/v1/*`).
3. **Data & SDK Bridge Layer (`src/services/`)**: Unified service layer bridging the Next.js Frontend with the backend or offline fallback.

## 5. Unified Class-Based Service Pattern (DRY & Parameterized Execution)
- **STRICT MANDATE**: Every section/domain must be encapsulated inside its own dedicated OOP Class under `src/services/sections/` (e.g., `ServicesSection`, `WorkSection`, `ClientSection`, `InquirySection`, `SiteSection`, `AuthSection`).
- All classes must extend or inject `ApiClient` (`src/services/core/ApiClient.js`) for centralized timeout handling, error normalization, and Sanctum token injection.

## 6. Enterprise Relational Database Blueprint (`brandbits` in MySQL / phpMyAdmin)
- **Database Engine**: `InnoDB` with Character Set `utf8mb4` and Collation `utf8mb4_unicode_ci`.
- **Primary Schema Reference**: `database/schema.sql`.
- **Relational Integrity & Foreign Keys**:
  - Always enforce Foreign Key constraints with explicit referential actions (`ON DELETE CASCADE` for parent-child relations like `service_features`, `ON DELETE RESTRICT` for categories, `ON DELETE SET NULL` for audit user links).
  - Normalization: Strict 3rd Normal Form (3NF) design.
- **Fast Query Indexing Mandate**:
  - All searchable or filterable columns (`slug`, `email`, `status`, `role`) MUST have B-Tree indexes.
  - Composite indexes MUST be applied on multi-column query patterns (e.g., `(is_active, display_order)`, `(category_id, is_active)`, `(status, created_at)`).
- **Core 20 Relational Tables**:
  1. `users`: RBAC admin users (`super_admin`, `admin`, `editor`).
  2. `personal_access_tokens`: Laravel Sanctum SHA-256 hashed token table.
  3. `site_settings`: Global metadata, brand brief, kicker, motto, and contact endpoints.
  4. `hero_slides`: Carousel images, captions, and subheads.
  5. `stats`: "Built to Deliver at Scale" metrics.
  6. `what_we_do`: 6 core capabilities pillars with JSON capability tags.
  7. `services`: 5 service lines with slugs, headlines, and descriptions.
  8. `service_features`: Child table of services with cascading deletes.
  9. `service_elements`: Child table of elements with cascading deletes.
  10. `service_highlights`: Child table of highlights with cascading deletes.
  11. `portfolio_categories`: Service-aligned portfolio categories.
  12. `portfolio_projects`: Exhibition projects linked to categories with foreign key constraints.
  13. `clients`: Logos for the kinetic marquee and the 3D tilted `ClientWall`.
  14. `process_steps`: 7-step process from Discover to Dismantle.
  15. `industries`: Industries served by BrandBits.
  16. `why_brandbits`: Core differentiators.
  17. `testimonials`: Client quotes and ratings.
  18. `inquiries`: Visitor project briefs and leads with status workflow (`new`, `in_review`, `contacted`, `closed`).
  19. `security_audit_logs`: User actions, IP addresses, user agents, and mutation logs.
  20. `login_attempts`: Anti-brute-force rate limiting and lockout tracking.

## 7. 50-Year Enterprise Security Protocol & Hacker Attack Defense Matrix
All developers and AI agents working on BrandBits must uphold the highest level of defensive programming against all known cyber threats:

1. **SQL Injection (SQLi)**:
   - NEVER concatenate raw strings into SQL queries.
   - All queries must use PDO prepared statements with strict parameter bindings or Eloquent ORM.
2. **Cross-Site Scripting (XSS)**:
   - React JSX auto-escaping enforced.
   - Any raw HTML or rich-text rendering must be sanitized with strict HTML-entity escaping and DOMPurify.
   - Public inputs (contact briefs) are trimmed, sanitized, and stored as plain text.
3. **Cross-Site Request Forgery (CSRF)**:
   - State-changing APIs require CSRF token validation.
   - Cookies must enforce `SameSite=Lax` or `SameSite=Strict` and `HttpOnly` flags.
4. **Brute Force & Credential Stuffing**:
   - Authentication endpoints throttled via Laravel RateLimiter (`throttle:5,1` - 5 attempts per minute).
   - Failed attempts logged in `login_attempts` with IP-based progressive delays and temporary lockout.
5. **Session Hijacking & Token Security**:
   - Laravel Sanctum tokens hashed using SHA-256 in the database.
   - Sensitive tokens transmitted over HTTPS and stored securely.
   - Token revocation on sign-out (`tokens()->delete()`).
6. **Insecure Direct Object References (IDOR)**:
   - Admin CRUD routes guarded by Laravel Policies and Gates (`can('manage', $record)`).
   - Strict role verification (`super_admin` vs `editor`).
7. **Mass Assignment Vulnerabilities**:
   - Explicit `$fillable` array whitelisting on every Eloquent model; never use un-guarded request input.
8. **Malicious File Upload & Remote Code Execution (RCE)**:
   - Uploaded assets checked for MIME type, file extension, and magic byte signature.
   - Uploads stored with randomized UUID filenames outside the web executable path.
   - Strip image EXIF metadata to remove embedded malicious PHP/shell payloads.
9. **Denial of Service (DoS / DDoS) Mitigation**:
   - Global rate limiting on API endpoints (max 60 req/min for public routes, 120 req/min for authenticated).
   - Hard limits on request payload body size (max 2MB for JSON payloads).
   - Database queries enforced with `LIMIT` caps (never allow unbounded `SELECT *`).
10. **Information Disclosure & Fingerprinting**:
    - `APP_DEBUG=false` in production.
    - Remove `X-Powered-By: PHP` and framework headers.
    - Standardized error envelopes that never leak stack traces, database credentials, or server paths.
11. **Timing Attacks**:
    - Constant-time string comparisons (`hash_equals()`) for all security hash, signature, and token comparisons.
12. **Clickjacking & Security Headers**:
    - Enforce HTTP headers: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

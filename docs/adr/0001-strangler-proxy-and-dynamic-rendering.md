# ADR 0001: Strangler Migration, Runtime API Proxy, and Per-Request Rendering

- **Status:** Accepted
- **Date:** 2026-11-23
- **Context issue:** #17

## Context

ProTech Rise Academy's legacy site is served as static HTML pages alongside `waitlist-api` in `OctoberCoder/tech-rise-academy`. We need to modernize the public site and learner experience in Next.js without breaking live admissions, payments, or existing email links, while also preparing for a gradual backend migration to `protechrise-platform`.

## Decisions

### 1. Strangler migration in a separate repository and deployment

`protechrise-web` lives in its own repository and deploys independently (initially at `dev.protechrise.com`, backed by an isolated dev `waitlist-api`). Public and learner routes are rebuilt and verified section by section while the legacy deployment remains untouched until cutover.

To support the parallel backend migration (`W-01`), `src/lib/api-proxy.ts` adds a route-prefix seam (`PLATFORM_API_ORIGIN`, `PLATFORM_API_ROUTES`) with a fail-safe kill switch (`FORCE_LEGACY_API`). Any route can be moved to `protechrise-platform` and reverted to legacy via environment variables and a process restart, without code changes or rebuilding the image (because `src/proxy.ts` parses `process.env` once at module load).

### 2. Proxy `/api/*` and legacy server routes at runtime in `src/proxy.ts` (not build-time rewrites)

All browser requests to `/api/*` (except Next.js's own `/api/health`) and the explicit legacy server-side routes in `src/lib/legacy-routes.ts` (`/status/verify`, `/referrer/verify`, `/claim`, `/r/<code>`, `/community`, `/community/pod`) are rewritten in `src/proxy.ts` to the configured backend origin rather than calling `API_ORIGIN` directly from the browser or baking destinations into `next.config.ts`.

**Why:**
- **Same-origin cookies and CSRF:** Session cookies, `SameSite` attributes, and CSRF checks work on one origin without cross-origin CORS/cookie workarounds.
- **Build once, promote anywhere:** The Docker image builds with no environment variables set; `API_ORIGIN` and the W-01 seam are read at runtime, so the exact same artifact can run in dev, staging, and production.
- **Centralized gating:** The dev Basic Auth gate and `X-Robots-Tag: noindex` headers apply uniformly to both pages and API responses in one place.

### 3. Render pages per request (`export const dynamic = "force-dynamic"`)

The root layout (`src/app/layout.tsx`) forces dynamic rendering on every request rather than static prerendering at build time.

**Why:**
- **Per-request CSP nonces:** Strict Content Security Policy (`src/lib/csp.ts`) requires a fresh cryptographic nonce per response; statically cached HTML cannot carry per-request nonces.
- **Runtime environment metadata:** Canonical URLs, Open Graph tags, `robots.txt`, and `(dev)` labels depend on runtime `SITE_URL` and `DEV_NOINDEX`. Prerendering at build time would bake dev hostnames and labels into promoted images.
- **Live admissions data:** Cohort open/closed state, fees, deadlines, and track availability come from the API at request time and must never go stale in static HTML.

## Consequences

- **Trade-offs:** Pages incur server-render latency on each request instead of serving from a static CDN cache, and `src/proxy.ts` is on the hot path for every request.
- **Mitigations:** The proxy performs only in-memory header/prefix checks (`parseEnv` runs once at module load), and API fetches use explicit timeouts and typed validation (`src/lib/api/`).
- **Operational benefit:** Zero build-time secret coupling, rollback of backend routes via `FORCE_LEGACY_API` and a process restart (no image rebuild), and uniform security headers across every route.

# protechrise-web

Next.js 16 (App Router) front-end for ProTech Rise Academy, deployed to `dev.protechrise.com`. It is a separate repository and deployment from the legacy `tech-rise-academy` / `waitlist-api` environments (staging and production), which it does not touch.

> **Contributing:** see [CONTRIBUTING.md](CONTRIBUTING.md) for issue tracking, branch/PR conventions, and the definition of done.

## Architecture

```text
Browser
  │
  ▼
Next.js Proxy (src/proxy.ts)
  ├── 1. Dev gate (src/lib/dev-gate.ts)
  │      Optional HTTP Basic Auth (skips /api/health) + X-Robots-Tag: noindex
  ├── 2. Platform sign-in redirect (src/lib/platform-signin.ts, W-03)
  │      When PLATFORM_SIGNIN_ORIGIN is set, 307-redirects /status and /portal to <origin>/sign-in
  ├── 2b. Switchover redirects (src/lib/cutover-map.ts, #75; docs/CUTOVER.md)
  │      Only when CUTOVER_REDIRECTS=true: legacy page URLs -> clean URLs here or the platform (307, no-store)
  ├── 3. Same-origin proxy via src/lib/api-proxy.ts
  │      Matches /api/* (except /api/health) and the legacy routes in src/lib/legacy-routes.ts
  │      (/status/verify, /referrer/verify, /claim, /r/<code>, /community, /community/pod)
  │      ├── Default / fallback ──► API_ORIGIN (legacy waitlist-api)
  │      └── Opt-in prefix match ─► PLATFORM_API_ORIGIN (protechrise-platform, W-01 seam)
  │                                 (forced back to legacy when FORCE_LEGACY_API is set and !== "false")
  └── 4. Page requests
         Per-request CSP nonce (src/lib/csp.ts) ──► Next.js App Router (dynamic per request)
```

For the rationale behind the strangler migration, runtime `/api/*` proxy, and per-request rendering, see [ADR 0001: Strangler migration, runtime API proxy, and per-request rendering](docs/adr/0001-strangler-proxy-and-dynamic-rendering.md).

## Quick Start (Local Development)

**Prerequisites:** Node.js `>=22` and npm.

1. Copy the example environment file and configure `API_ORIGIN`:

   ```bash
   cp .env.example .env.local
   ```

   Point `API_ORIGIN` at a local `waitlist-api` (`http://localhost:3000`) or the **dev** `waitlist-api` (own database, Paystack test keys, email allow-list). **Never** point local development at staging or production.

2. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev          # http://localhost:3100
   ```

3. Run checks before opening a PR:

   ```bash
   npm run typecheck    # tsc --noEmit
   npm run lint         # ESLint
   npm run test:coverage # Vitest + 80% coverage gate on src/lib
   npm run build        # Production build (must succeed with no env vars set)
   ```

## Environment Variables

Validation lives in `src/lib/env.ts` (Zod) and fails fast at startup.

| Variable | Required | Purpose |
| --- | --- | --- |
| `API_ORIGIN` | Yes (at runtime) | Base URL of this environment's legacy `waitlist-api`. All proxied `/api/*` routes fall back here. |
| `PLATFORM_API_ORIGIN` | No | Base URL of `protechrise-platform` for the W-01 route-by-route API seam. Leave unset to keep every route on legacy. |
| `PLATFORM_API_ROUTES` | No | Comma-separated `/api/*` path prefixes routed to `PLATFORM_API_ORIGIN` (e.g. `/api/tracks,/api/public-fee`). |
| `FORCE_LEGACY_API` | No | Kill switch. When set to any value other than `"false"`, forces every proxied route back to `API_ORIGIN` (requires a process restart). Unset does not force legacy. |
| `SITE_URL` | In prod | Public origin of this site (canonical URLs, Open Graph, sitemap, `robots.txt`). Defaults to `http://localhost:3100` in dev; **required and `https`** when `DEV_NOINDEX=false`. |
| `LMS_ORIGIN` | No | Origin of the LMS for one-time hand-off links on `/portal` and `/status`. Fails closed (hides the button) if missing or invalid. |
| `PLATFORM_SIGNIN_ORIGIN` | No | W-03: origin of the platform host. When set to a valid origin, `/status` and `/portal` redirect (`307`, `no-store`) to `<origin>/sign-in`. Unset or invalid leaves those routes as-is. |
| `CUTOVER_REDIRECTS` | No | #75: set to `"true"` on switchover day to turn on the legacy URL redirects in `src/lib/cutover-map.ts` (see `docs/CUTOVER.md`). The platform ones also need `PLATFORM_SIGNIN_ORIGIN`. Off by default. |
| `DEV_NOINDEX` | No | Defaults to `true`: sends `X-Robots-Tag: noindex, nofollow`, disallows crawlers in `robots.txt`, and labels titles/footer `(dev)`. Set to `"false"` only in production. |
| `DEV_BASIC_AUTH_USER` / `DEV_BASIC_AUTH_PASS` | No | Set both to require HTTP Basic Auth on every route except `/api/health`. |
| `CSP_REPORT_ONLY` | No | Set to `"true"` to send CSP in report-only mode as an emergency escape hatch. Leave unset to enforce. |

## Content Security Policy

Every HTML response receives a strict CSP with a fresh per-request nonce built in `src/lib/csp.ts` and attached by `src/proxy.ts`. Next.js reads the nonce from the request header and stamps its own scripts and styles automatically. To allow a vetted third-party origin (such as Sentry or consent-gated analytics), add it to `EXTRA_SOURCES` in `src/lib/csp.ts` for only the directives that need it and add a test in `tests/csp.test.ts`.

## How Tests Are Organised

Tests run with Vitest (`npm test` or `npm run test:coverage`). Coverage enforces an 80% threshold on `src/lib`.

| Path | What it covers |
| --- | --- |
| `tests/*.test.ts` | Core utilities (`env`, `api-proxy`, `dev-gate`, `csp`, `site-config`, `fee`, `tracks`, `portal`, `seo`, `design-tokens`, etc.). |
| `tests/components/*.test.tsx` | Client/UI component behavior in `jsdom` (`mobile-nav`, `grid-canvas`, `error-pages`, `waitlist-newsletter`). |
| `tests/features/*.test.ts` | Feature-level logic for `/apply`, `/status`, `/portal`, `/claim/*`, and home views. |
| `tests/api/*.test.ts` | API client, Zod schemas, endpoint mappings, legacy/platform contract tests, and recorded fixtures (`npm run fixtures:record`). |
| `tests/api/live.test.ts` | Opt-in smoke tests against a live dev API (`npm run test:live`; skipped during normal `npm test`). |

## Deploy (Coolify)

Build from the repository root with the included `Dockerfile` (port `3100`, health check at `/api/health`). Because `API_ORIGIN` and all other settings are read at runtime in `src/proxy.ts` and server components, the Docker image builds without any environment variables set. See [`docs/DEPLOY_DEV.md`](docs/DEPLOY_DEV.md) for deployment details.

## Repository Layout & Docs

- `src/app/` — Next.js App Router pages, metadata routes, and error boundaries
- `src/components/` — Shared layout, header/footer, and page section components
- `src/features/` — Domain feature modules (`application`, `status`, `portal`, `claim-start`, `claim-confirmed`)
- `src/lib/` — Environment parsing, dev gate, CSP, site config, and typed API client
- `src/styles/tokens.ts` — Design token constants shared with non-CSS consumers (`next/og`, `manifest.ts`, `viewport`)
- `src/data/` — Country, dial-code, and city data (ODbL / CC BY 4.0 attribution in `geo.json`)
- `tests/e2e/` — Playwright end-to-end tests (`npm run test:e2e`). Run `npm run build` first; Playwright starts `scripts/e2e-stub-api.mjs` (recorded fixtures from `tests/fixtures/api/`) alongside `next start`. To add a journey, create a `*.spec.ts` under `tests/e2e/` and stub any new API route in `scripts/e2e-stub-api.mjs`.
- `docs/adr/` — Architecture Decision Records
- `docs/API_CLIENT.md`, `docs/APPLICATION_FORM.md`, `docs/PORTAL.md`, `docs/DESIGN_TOKENS.md`, `docs/LEGACY_URLS.md`, `docs/SESSION_COOKIES_AND_CSRF.md`, `docs/DEV_PORTAL_RUNBOOK.md`
- `reference/` — Gitignored local study material only; never committed or built

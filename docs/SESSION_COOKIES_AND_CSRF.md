# Session cookies, SameSite and CSRF behind the proxy

Review for issue #72. It records how the session cookies and the cross-site guard work when the browser talks to this
front-end and `src/proxy.ts` forwards `/api/*` to waitlist-api, what was found, and what is still open.

## Scope and method

- **Read:** `src/proxy.ts`, `src/lib/api-proxy.ts`, `src/lib/forwarded-ip.ts`, `src/lib/legacy-routes.ts` and the headers in
  `next.config.ts` here; and, read-only, waitlist-api's `lib/session.js`, `lib/request-guard.js`, `lib/http-utils.js`,
  `lib/track-change.js`, the cookie and guard code in `app.js`, and `tests/request-guard-coverage.test.js`. The API facts
  below were checked against `tech-rise-academy` `origin/main` at `efe79a0`. Names are functions and constants, because line
  numbers move.
- **Method:** the `security-audit` skill in focused-review mode: a finding needs a lower-trust actor, a crossed boundary and a
  concrete result; anything that depends on how a host is configured is marked *needs validation*, not guessed.
- **Not done:** waitlist-api was not run, and no deployed endpoint was probed. The only code executed was this repo's own
  tests. The issue asks for "the security-reviewer checklist"; no checklist by that name exists in this setup, so it was not
  run. Do not read this as having been run against one.

## How it works

### The cookies

All four are set by waitlist-api and pass through the proxy. None has a `Domain`, so each is **host-only**: the browser stores
it for the host that served the response, which through the proxy is the front-end host.

| Cookie | Set by | Attributes | Lifetime |
|---|---|---|---|
| `admin_session` | staff sign-in | `HttpOnly; Path=/; SameSite=Strict` | 1 hour |
| `applicant_session` | `POST /status/verify` | `HttpOnly; Path=/; SameSite=Strict` | 24 hours |
| `referrer_session` | `/referrer/verify` | `HttpOnly; Path=/; SameSite=Strict` | 24 hours |
| `ref_attribution` | `GET /r/<code>` | `HttpOnly; Path=/; SameSite=Lax` (Lax so it survives the click from another site) | referral window, 1 to 365 days |

`Secure` is added **only when the API process runs with `NODE_ENV=production`** (every call site in `app.js` tests
`process.env.NODE_ENV === 'production'`). It does not depend on the request scheme or on the proxy.

### The cross-site guard

`SameSite=Strict` stops other *sites*, but a page on a sibling subdomain (for example a forum with user content) is
same-site, so the cookie is still sent. waitlist-api therefore adds two checks, in `lib/request-guard.js`:

1. `isCrossSiteMutation`: a state-changing request must come from this site's own origin. It trusts `Sec-Fetch-Site`
   (`same-origin` or `none` only). Browsers without that header fall back to `Origin`, compared with the request `Host` and
   the host of `PUBLIC_BASE_URL`. **A request with neither header is treated as not from a browser and passes.**
2. `hasNonJsonBody`: a body that is not `application/json` is refused, which blocks the "simple form" requests a page can
   send without a preflight.

They apply to everything under `/api/admin/`, the state-changing `GET /api/admin/logout`, and the exact paths
`/api/applications/reconcile-import`, `/api/status/lms-handoff`, `/api/status/switch` and `/api/portal/items/complete`.
`tests/request-guard-coverage.test.js` fails if a new state-changing route is neither guarded nor listed as exempt with a
reason, so the list cannot silently go stale. `POST /status/verify` is exempt from the list but runs the same origin check itself.

### What the proxy must do

- Pass `Cookie`, `Origin`, `Sec-Fetch-Site`, `Content-Type` and `Content-Length` through **unchanged**, so the API sees the
  browser's own values. This works today: `Sec-Fetch-Site` is computed by the browser for the request to this front-end,
  so our own pages are `same-origin` and a sibling subdomain is `same-site`.
- **Never invent** `Sec-Fetch-Site` or `Origin`. If it dropped both, every guarded route would fail open, because the API
  treats a request with neither as a non-browser caller.
- Never set a cookie itself. Cookies come only from the API's response.
- Know that the upstream `Host` is the API host, not the public one. That is why the `Origin` fallback needs
  `PUBLIC_BASE_URL` to be the public front-end host (see V2).

This repo changes no state of its own: its only route handler is `GET /api/health`, and it has no server actions.

## Findings

| # | Status | Severity | Summary |
|---|---|---|---|
| F1 | Confirmed (reproduced by a test here) | Low | The dev gate's `Authorization` header is forwarded to the backend. **Fixed in this PR.** |
| F2 | Needs validation (source path is clear; not run) | None assigned | A cookie-authenticated route that changes state, and two logouts, sit outside the cross-site guard. Follow-up in `tech-rise-academy`. |
| V1 | Needs validation | n/a | `Secure` depends on `NODE_ENV=production` in the API process. |
| V2 | Needs validation | n/a | `PUBLIC_BASE_URL` must be the front-end host. Known wrong on dev. |
| V3 | Needs validation | n/a | Two cookie-authenticated GET responses set no `Cache-Control`. |

### F1. Dev-gate credential forwarded to the backend (fixed)

- **Actor and action:** none needed; every request while `DEV_BASIC_AUTH_USER` and `_PASS` are set.
- **Cause:** `evaluateGate` checks the `Authorization` header but nothing removed it, and the proxy copies all request headers
  upstream. waitlist-api never reads `Authorization` (it only lists the name in its CORS allow-headers), so nothing there needs it.
- **Result:** the shared dev password is sent to waitlist-api, and to the platform when `PLATFORM_API_ROUTES` routes a path
  there, where request logging or error tooling could capture it. Dev only, and both backends are ours, hence low.
- **Evidence:** before the fix, `proxy()` with the gate on returned the upstream request with `Authorization: Basic dTpw`
  for both a legacy and a platform route. The tests in `tests/proxy-session-headers.test.ts` failed, then passed after the fix.
- **Fix:** `buildProxyHeaders` drops `Authorization` when `stripAuthorization` is set, and `src/proxy.ts` sets it whenever the
  gate is configured. With no gate the header is left alone, since nothing here consumed it.

### F2. Cookie-authenticated routes outside the cross-site guard

Three applicant and referrer routes authenticate with a `SameSite=Strict` cookie but are not in `GUARDED_EXACT`, so neither
`isCrossSiteMutation` nor `hasNonJsonBody` runs for them: `POST /api/status/track-change`, `POST /api/status/logout` and
`POST /api/referrer/logout`. `tests/request-guard-coverage.test.js` lists all three as exempt.

- **Actor and action:** a page on a same-site sibling subdomain (the guard's own stated threat: for example a forum with user
  content) sends a cross-origin `POST` to one of them. `SameSite=Strict` does not stop it, because a sibling subdomain is
  same-site. For `track-change`, a `text/plain` body avoids a preflight, and the handler reads the body with `readBody` and
  `JSON.parse`, which check no content type.
- **Result for the two logouts:** the visitor's session is cleared and they must request a new sign-in link. A nuisance only.
- **Result for `track-change`:** `createTrackChangeRequest` inserts a `track_change_requests` row and writes an audit entry
  ("Applicant #N requested track change") whenever the change window is open (a cohort exists, the cutoff has not passed, no
  request is pending or used, and there is an alternative track). The victim then has a pending request they did not make,
  which also blocks their own request until an admin decides, and an admin who approves it moves them to another track.
- **Why this is not "always 409":** the exemption note in the coverage test says this route "always answers 409
  (immutable)". That is out of date: learners can request a course change (the feature added in commit `9641014`, "let learners
  request a course change after LMS hand-off"), and the 409 is only returned while the window is closed. The `CORS *` part of the
  note is right as far as it goes: it stops the attacker reading the response. It does not stop the request being sent, with
  the cookie, and the handler running.
- **Conditions:** an attacker-controlled page on a same-site origin, a signed-in applicant (24-hour session) who visits it, and
  an open window. A lasting effect needs an admin to approve. Those are uncommon preconditions, so this is a limited-blast-radius
  integrity issue, not a data exposure.
- **Why it is not confirmed:** the path is clear in source and was re-checked on `origin/main`, but waitlist-api was not run (no
  sandbox with the controls the review rules require). Safe local plan, in the API repo with its dummy-tenant test harness:
  sign in as a test applicant, `POST /api/status/track-change` with `Sec-Fetch-Site: same-site`, a `text/plain` body of
  `{"requestedTrack":"<alternative>"}` and the session cookie, and expect `403 cross_site_request_blocked`. Today it should
  return `200`.
- **Fix (in `tech-rise-academy`, smallest change):** add `/api/status/track-change`, `/api/status/logout` and
  `/api/referrer/logout` to `GUARDED_EXACT` in `lib/request-guard.js`, remove them from `EXEMPT` in the coverage test (which
  fails on a stale exemption), and correct the note. Our own pages call these routes same-origin with JSON, so the guard
  should not block them. Re-check the `/status` call before shipping.

### V1. `Secure` on every cookie

Cookie `Secure` follows `NODE_ENV`, not the scheme. `docs/LEGACY_URLS.md` records that `Set-Cookie` was seen on dev with `Secure`.
Confirm it again on each environment at cutover: on a **non-production** API with a test referrer code, request
`curl -sI https://<front-end host>/r/<test code>` and check that `Set-Cookie: ref_attribution=...` includes `Secure`
(this increments a click counter). For the session cookies, look at the `Set-Cookie` of a real sign-in in the browser tools.

### V2. `PUBLIC_BASE_URL`

The `Origin` fallback and the `/status/verify` origin check trust the host of `PUBLIC_BASE_URL`. Through the proxy the upstream
`Host` is the API host, so this setting must be the public front-end host. `docs/LEGACY_URLS.md` already notes that the dev API
has it set to the API host. The effect there is fail-closed: a browser that lacks `Sec-Fetch-Site` gets `403`. Set it to the
front-end host before cutover, and in production. It is a URL, not a secret.

### V3. Caching of two cookie-authenticated responses

`json()` in `lib/http-utils.js` sets no `Cache-Control`. Most cookie-authenticated handlers (`handlePortalState`,
`handlePortalHome`, `handlePortalItemComplete`, `handleStatusLms`) set `private, no-store` themselves, but
`handleStatusMe` and `handleReferrerMe`, which return an applicant's or referrer's own details, do not. A compliant shared cache
will not store a response with no validators, so this is only reachable if a cache rule in front (Cloudflare "cache everything",
Traefik) stores `/api/*`. That is not visible from source. Check on dev, in a signed-in browser, that `/api/status/me` shows no
`cf-cache-status: HIT`, and that no cache rule covers `/api/*`. Either way, adding `private, no-store` to those two handlers
matches their siblings and costs nothing.

## Checked and fine

- `Access-Control-Allow-Origin: *` on the public CORS paths comes with no `Access-Control-Allow-Credentials`, so a script on
  another origin cannot read a credentialed response, and the `Strict` cookie is not sent cross-site anyway.
- `GET /api/admin/logout` is state-changing and is covered by the guard.
- The proxy does not rewrite `Set-Cookie`, and sets none of its own.

## Regression tests

`tests/proxy-session-headers.test.ts` runs the real `proxy()` and pins:

- `Cookie`, `Origin`, `Sec-Fetch-Site`, `Content-Type` and `Content-Length` reach the backend unchanged for an admin route, a guarded
  applicant route and `/status/verify`.
- A `same-site` or `cross-site` request is not made to look `same-origin`.
- `Sec-Fetch-Site` and `Origin` are never invented.
- The proxy's own responses never carry `Set-Cookie`.
- The dev-gate `Authorization` header is not forwarded to the legacy or platform backend, and is left alone when no gate is set.

To confirm the first group can fail, the proxy was temporarily changed to drop `Sec-Fetch-Site` and `Origin`; five tests failed,
and all passed again once it was restored.

## When to revisit

Re-run this review, or at least these tests, when you add a proxied route, change `buildProxyHeaders`, add a cookie, or when
waitlist-api's guard list changes. A new cookie-authenticated, state-changing route belongs in the API's guard list.

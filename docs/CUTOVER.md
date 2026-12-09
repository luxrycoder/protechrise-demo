# Switchover runbook: protechrise.com moves to this app (15 Dec 2026)

Issues: #75 (plan, redirect map, rollback) and #81 (switch the public pages). It runs on the same day as the platform
switch to `my.protechrise.com` (protechrise-platform #113; its URL map is `docs/LEGACY_URLS.md` there).

**Today:** `protechrise.com` is served by the legacy app (`tech-rise-academy`, `waitlist-api`, Coolify app
`protechrise-prod`). This app runs only on `dev.protechrise.com`, behind basic auth.

**After:** this app serves `protechrise.com`. The legacy app keeps running on a second hostname as the API behind
this app's proxy (`/api/*` and the emailed token links). Applicant, student, sponsor and staff pages are on the
platform. Nothing is deleted, so rollback is "move the domain back".

Who does what: every Coolify, Cloudflare and DNS step below is for the owner (or someone they name) to do by hand.
Nobody runs them from a script, and secrets are entered only in Coolify.

## 1. The route map

The data is [`src/lib/cutover-map.ts`](../src/lib/cutover-map.ts). Every public legacy path is listed in
[`tests/fixtures/legacy-public-paths.json`](../tests/fixtures/legacy-public-paths.json), and
`tests/cutover-map.test.ts` fails if one has no entry. The test also checks that pages marked "served here" exist,
that same-host redirects land on real pages, and that the proxy allow-list matches.

| Handling | Paths | What happens |
|---|---|---|
| Served here | `/`, `/faq`, `/privacy`, `/refund-policy`, `/tracks`, `/tracks/<slug>`, `/find-my-track`, `/apply`, `/thank-you`, `/newsletter-unsubscribe`, `/unsubscribed`, `/claim/start`, `/claim/confirmed`, `/robots.txt`, `/sitemap.xml`, `/images/hero/*`, `/images/tracks/*` | page or file in this app |
| Redirect (308, always on) | `/index.html`, `/faq.html`, `/privacy.html`, `/refund-policy.html` → clean URL | `LEGACY_REDIRECTS` (permanent ones) in next.config |
| Redirect (307, always on) | `/application`, `/application.html`, `/scholarship` → `/apply` | `LEGACY_REDIRECTS` (temporary ones), sent by `src/proxy.ts` with `Cache-Control: no-store`; query string kept |
| Redirect (307, flag) | the other `*.html` spellings of pages served here → clean URL | query string kept |
| Retire (307, flag) | `/404.html` → `/`; `/tracks/_track.html` → `/tracks`; `/og-default.png` → `/opengraph-image`; `/favicon*.{svg,png}` → `/icon.png`; `/apple-touch-icon.png` → `/apple-icon.png` | query string kept |
| Proxied to the legacy API (as today) | `/api/*`, `/status/verify`, `/referrer/verify`, `/claim`, `/r/<code>`, `/community`, `/community/pod` | unchanged request and response, cookies included |
| Platform (307, flag) | `/status`, `/portal`, `/login`, `/set-password` → `/sign-in`; `/reset-password` → `/forgot-password`; `/dashboard`, `/dashboard/*` → `/admin`; `/sponsor` → `/sponsorship`; `/sponsor-portal` (an emailed token link; the token is dropped), `/sponsor-thank-you` → `/sponsor/dashboard`; `/sponsored?token=` → `/sponsored/<token>`; each `.html` spelling the same | nothing from the request is copied except a sponsored token the platform would accept and, for `/login`, a same-site `returnTo`; `Cache-Control: no-store` |
| Gone (404) | `/assets/*`, `/vendor/*`, `/data/*`, `/consent.js`, `/sentry-init.js`, `/images/hero/s7.webp` | only the legacy pages loaded them |
| **Decision needed** (404 until decided; `/join` and `/referrer` block go-live, step 6.1) | `/join`, `/referrer`, `/become-a-referrer` (and `.html`), `/discourse/sso` | see section 2 |

Flag: `CUTOVER_REDIRECTS=true` turns on the "flag" rows; it is off by default and read at request time. The platform
rows also need `PLATFORM_SIGNIN_ORIGIN=https://my.protechrise.com` (the same setting that turns on W-03 for `/status`
and `/portal`); without it they are skipped. **Every flagged redirect is a 307 with `Cache-Control: no-store`**, so
browsers cache none of them and a rollback (or turning the flag off) undoes them at once. Make them permanent only
after the final state is agreed, in a later change. Of the always-on `LEGACY_REDIRECTS`, only `*.html` → its own
clean URL is 308, because the legacy app 301s those to the same place itself, so a cached one still works after a
rollback. `/application`, `/application.html` and `/scholarship` → `/apply` are 307 with `no-store`: legacy `/apply`
302s to `/application`, so a cached permanent `/application` → `/apply` would loop after a rollback (review on #229).
Next does not add `headers()` to `next.config` redirects, so `src/proxy.ts` sends these three. Make them permanent only
after hypercare (section 8).

Other behaviour to know:

- Paths match exactly, as in the legacy app (its router compares `url.pathname` exactly, so `/Login` 404s there too).
  A trailing slash is removed by Next first (`/login/` → 308 → `/login`), then the map applies.
- The flag is one switch for the whole map, read at request time; changing it in Coolify needs a restart, not a
  rebuild. It is set on the preview host too, so the redirects are tested before the day; the switch-day lever is the
  domain move, and the flag is the smaller rollback (section 7).
- Platform redirects put the sponsored token in a `Location` header, so it appears in edge and server logs as the
  legacy URL already did. The platform's `/sponsored/<token>` page should send `Referrer-Policy: strict-origin` or
  stricter (platform side; not checked here).

### Token links already emailed: where they end up

| Link | Legacy API answer (unchanged, proxied) | Then, after the switch |
|---|---|---|
| `/status/verify?token=` (sign-in) | GET: Continue page; POST sets the **legacy** applicant session and 303s to `/status` (or `/portal`) | `/status` and `/portal` 307 to `my.protechrise.com/sign-in`. The legacy session is unused; the applicant signs in again on the platform. **Intended:** applicant pages live on the platform now. |
| `/status/verify?token=` (expired or used) | 302 to `/status?expired=1` | platform `/sign-in` (the "expired" hint is lost) |
| `/status/verify?token=` (payment resume) | 302 to `/claim?token=` (proxied, still pays), or `/application?resume=paid\|expired\|unavailable` | `/apply?resume=...`. **Gap:** `/apply` here ignores `resume`, so the visitor sees an empty form with no explanation. Section 3 has the check. |
| `/referrer/verify?token=` | sets the referrer session, 302 to `/referrer` (or `/referrer?expired=1`) | **404 unless decision 2 is made**. Blocks go-live (step 6.1). |
| `/join?token=` | the legacy page; its `/api/join/*` calls are proxied | **404 unless decision 1 is made**. Blocks go-live (step 6.1). |
| `/claim?token=` | 302 to Paystack, or to `/claim/start?token=` | `/claim/start` and `/claim/confirmed` are served here |
| `/r/<code>` | sets `ref_attribution`, 302 to `/application` | 307 to `/apply` (always on, `no-store`), cookie kept |

How this agrees with the platform's map (`protechrise-platform/src/domain/cutover/legacy-urls.ts`):

- The platform's own redirects (`/sponsored?token=`, `/privacy.html`, `/login`) apply only on `my.protechrise.com`.
  Platform #552 (`docs/infra/cutover-edge.md`, "Gaps" 1) found that the apex would 404 on `/sponsored?token=` and
  `/login`. This map closes that: with the flag on, `protechrise.com/sponsored?token=<t>` (and `.html`) goes to
  `my.protechrise.com/sponsored/<t>`, and `/login` (and `.html`) to `/sign-in`, copying only `returnTo` and only when it is a same-site path
  (`/login?returnTo=/sponsor` → `/sign-in?returnTo=%2Fsponsor`, as #552 expects; the platform's sign-in page
  validates it again). Nothing else in the query is copied: a login link can carry tokens. The token check
  is the platform's `sponsoredLocation` check, character for character (same allowed characters, 1–512 long, one
  extra decode, no `/`, `\` or `..`). One difference: a refused token goes to `/sponsorship` here, where the platform
  serves its own `/sponsored` page.
- **307, not 308.** #552's readiness check asks for 308 token-link redirects on the apex. This PR ships 307 with
  `no-store` on purpose, so a rollback leaves nothing cached (review on #229). The two must agree before 11 Dec:
  #552's check should accept 307 until hypercare ends, and both move to 308 together in a later change (section 8). `/privacy.html` stays on this host (`/privacy` here is the public policy).
- The platform marks `/claim`, `/claim/start`, `/claim/confirmed`, `/status/verify`, `/r/<code>`, `/community` and
  `/join` as `waitlist-api, map-only`: the legacy API keeps answering them. This map does the same (proxied, or the
  claim pages served here).
- The platform lists `/referrer` as owned by web, but web#44 moved referrers to the platform (platform#78). One side
  must change; see section 2.
- The platform has no `/status`, `/claim`, `/join` or `/set-password` page. That is why `/status` and `/set-password`
  go to `/sign-in`, and why `/join` is still open.

## 2. Decisions the owner must make before 15 Dec

1. **`/join?token=` (cohort join links already emailed).** In the legacy app it is a static page over
   `/api/join/info` and `/api/join/confirm`; those API calls are already proxied, so only the page is missing. Options:
   build the page here or on the platform (platform#73 lists it), or accept that old links 404.
2. **Referrers (`/referrer`, `/become-a-referrer`).** Does the referral programme continue after 15 Dec? If yes, the
   platform builds the pages (platform#78) and this map sends them there. If no, retire both to `/`. `/r/<code>` and
   `/referrer/verify` stay proxied either way.
3. **`/discourse/sso`.** The legacy README says the community's DiscourseConnect login calls it, but the legacy `app.js`
   has no such route (checked 28 Nov; web#90 found the same), so today it 404s on `protechrise.com` too. Confirm in the
   Discourse admin that `discourse connect url` does not point at `protechrise.com`; if it does, community sign-in is
   already broken and is platform#33's problem, not this switch's.
4. **Webhooks.** **Paystack is already decided:** the platform's plan (`docs/infra/switchover-readiness.md` section C
   step 1a, decided 27 Nov) repoints the live webhook to `https://my.protechrise.com/api/webhooks/paystack` at the
   cutover, and the platform's rules 3 and 4 cover it from then on. That plan wins over anything here. Until that
   moment Paystack still posts to the legacy URL; if that URL is on the apex, the apex rule (4.4) must be live before
   the domain moves (step 3), or confirmations stop before the cutover does. After a platform rollback past the first
   new write, the webhook stays on the platform (step 1a rollback). **Still open, for Mailgun, Mailjet and the other
   legacy senders:** repoint each to wherever its handler lives after the cutover, or keep it on the apex under 4.4.
   By 4 Dec (the G5 rehearsal), the owner copies the webhook URL each dashboard shows today (Paystack live and test,
   Mailgun, Mailjet, Brevo, Resend, ACS) into the platform's decisions log, with what happens to each at the cutover.
5. **Hostname for the legacy app** after it gives up `protechrise.com` (this runbook uses `legacy.protechrise.com`).
6. **Staging rehearsal.** #75 needs the rollback done once on staging, which needs staging (#74). If staging is not
   ready by 8 Dec, the owner decides whether to rehearse on dev or go without one.

## 3. Content and readiness checks before cutover (by 8 Dec)

- [ ] **Home page campaign numbers (#22).** `src/content/home.ts` hard-codes `campaign: { spots: "2500",
  cohortLabel: "January 2027" }`, and `src/content/home-faq.ts` says the cohort starts 11 January 2027. Confirm both
  are still true for 15 Dec, or replace them with the live cohort data (#22) before the switch.
- [ ] Legal and copy sign-off (#31); privacy text matches the legacy page (#228).
- [ ] Cookie banner, analytics only after consent (#21).
- [ ] Security review of auth, payment and input paths (#76).
- [ ] CSP enforced, not report-only, and no violations on dev (#77).
- [ ] Cloudflare managed `robots.txt` decision (#80): it must not override this app's `robots.txt` in production.
- [ ] No "(dev)" labels once `DEV_NOINDEX=false` (by eye on the preview host after step 6.2).
- [ ] Track slugs from `/api/tracks` match the legacy `/tracks/<slug>` links in ads and emails.
- [ ] Decisions 1 to 6 in section 2 are recorded on #75, **and decisions 1 and 2 are implemented** (a page or
  redirect answers `/join?token=` and `/referrer`), or the owner has accepted in writing on #75 that those emailed
  links 404. This is a go-live blocker (step 6.1).
- [ ] `/apply?resume=expired|paid|unavailable` shows a short explanation instead of an empty form (or the owner accepts
  the gap). Old payment-resume links land there (section 1, token links).
- [ ] Cloudflare edge rules for the apex are in place and tested on staging (section 4.4).
- [ ] Rollback rehearsed (section 6), on staging or as decided.
- [ ] The platform's runbook (#113) and this one agree on the time of day.

## 4. Before the day (11 to 14 Dec)

**4.1 Cloudflare: a hostname for the legacy app (owner).**
In Cloudflare DNS add a proxied CNAME `legacy` to the shared tunnel, the same as `dev-api`. In Zero Trust, Networks,
Tunnels, add a public hostname `legacy.protechrise.com` to the tunnel with service `http://localhost:80` (Traefik),
like the existing rules.

*Check:* `curl -s https://legacy.protechrise.com/api/health` returns 404 from Traefik (no app has the domain yet),
and `protechrise.com` still serves the legacy site.

**4.2 Coolify: give the legacy app its second domain (owner).**
In `protechrise-prod`, Configuration, Domains, add `https://legacy.protechrise.com` **next to** `https://protechrise.com`
(comma-separated). Do not change any environment variable; `PUBLIC_BASE_URL` stays `https://protechrise.com`, because
email links must keep pointing at the public site. Redeploy so Traefik picks up the domain.

*Check:* `curl -s https://legacy.protechrise.com/api/health` and `curl -s https://protechrise.com/api/health` both
report the legacy app with the same `release`.

**4.3 Coolify: create the production web app (owner).**
New application from `OctoberCoder/protechrise-web`, branch `main`, Dockerfile, port `3100`, health check
`/api/health` (as in `docs/DEPLOY_DEV.md`, section 2). Name it `protechrise-web-prod`. Domain for now:
`https://www-next.protechrise.com` (add its CNAME and tunnel rule as in 4.1). Runtime variables:

| Variable | Preview value (until the switch) | Value at the switch |
|---|---|---|
| `API_ORIGIN` | `https://legacy.protechrise.com` | same |
| `SITE_URL` | `https://protechrise.com` | same |
| `DEV_NOINDEX` | `true` | `false` |
| `DEV_BASIC_AUTH_USER`, `DEV_BASIC_AUTH_PASS` | set (new values, not dev's) | **removed** |
| `PLATFORM_SIGNIN_ORIGIN` | `https://my.protechrise.com` | same |
| `CUTOVER_REDIRECTS` | `true` | `true` |
| `TRUST_CLOUDFLARE` | unset (true) | same |
| `CSP_REPORT_ONLY` | the value proven on dev (#77) | same |
| `PLATFORM_API_ORIGIN`, `PLATFORM_API_ROUTES`, `FORCE_LEGACY_API` | unset (all `/api` to legacy) | unless the platform runbook says otherwise |

*Check (with the preview credentials):* run the smoke checks in section 5 against `https://www-next.protechrise.com`.
Expect `X-Robots-Tag: noindex` while `DEV_NOINDEX=true`.

**4.4 Cloudflare: edge rules for machine calls on the apex (owner).**
The platform's `docs/infra/cutover-edge.md` (platform PR [#552](https://github.com/OctoberCoder/protechrise-platform/pull/552),
section 1, "Webhooks that arrive on the apex") owns the zone's rules and their wording; follow it, not a copy here.
In short, for this switch:

- **Rule 5, "Apex webhooks: skip"**, for every webhook that stays on `protechrise.com` (decision 4). Skip, logging on,
  with #552's narrow components only (Security Level, Browser Integrity Check, Super Bot Fight Mode if the plan has it)
  plus *All remaining custom rules*. Managed rules or rate limiting are added to a skip only for a rule ID that
  Security → Events shows firing on these paths. Expression: `http.host eq "protechrise.com" and
  http.request.method eq "POST" and http.request.uri.path in {…}`, with **the exact paths from the 4 Dec URL list**.
  The legacy `app.js` has `/api/paystack-webhook`, `/api/mailgun-webhook`, `/api/mailjet-webhook`,
  `/api/brevo-webhook`, `/api/resend-webhook` and `/api/webhooks/acs`, but those are unconfirmed until the dashboards
  are read. No source-address check: the legacy API verifies each sender's signature.
- **Paystack** moves to `my.protechrise.com/api/webhooks/paystack` at the cutover and is then covered by **rules 3 and
  4** on the platform host: rule 3 skips the challenge for any source, and rule 4 only **logs** deliveries from an
  address outside Paystack's list (`52.31.139.75`, `52.49.173.169`, `52.214.14.220`). It changes to Block only on
  #552's conditions. Until the repoint, Paystack's apex path is in rule 5. Paystack does not follow redirects and
  allows 5 seconds, so a challenge or a 3xx is a failed delivery.
- **Cache rule, "Apex dynamic: bypass".** Bypass cache for `/api/*`, `/status/verify`, `/referrer/verify`, `/claim`,
  `/claim/*`, `/r/*`, `/community*`, and every path this map redirects. They are all `no-store` already; the rule
  protects against a zone-level "Cache Everything".
- **Bot Fight Mode** cannot be skipped by any rule (#552 section 1): check it is off for the zone.

*Check:* there is no staging apex. On the preview host (`https://www-next.protechrise.com`, step 4.3), an unsigned
POST reaches the legacy API through this app's proxy: `curl -s -o /dev/null -w '%{http_code}\n' -X POST
https://www-next.protechrise.com/api/paystack-webhook` returns the legacy API's own rejection (`401` or `400`), not a
Cloudflare challenge page. On the apex, rule 5 only matters once it is live: after it is enabled (before step 3), resend
a test event from each dashboard that still points at the apex, and check that Security → Events shows rule 5 matched.
`curl -sI https://protechrise.com/api/tracks` shows `cf-cache-status: BYPASS` or `DYNAMIC`.

## 5. Smoke checks (used after every step on the day)

`B` is the base URL being checked. Add `-u user:pass` while basic auth is on.

```bash
B=https://protechrise.com
curl -s $B/api/health                                                       # this app: {"ok":true,"service":"protechrise-web"}
for p in / /faq /privacy /refund-policy /tracks /find-my-track /apply /thank-you; do
  printf '%s ' $p; curl -s -o /dev/null -w '%{http_code}\n' $B$p; done      # all 200
curl -sI $B/faq.html | grep -i '^location'                                  # /faq (308, always on)
curl -sI "$B/application?ref=x" | grep -iE '^(location|cache-control)'      # /apply?ref=x, no-store (307, always on)
curl -sI $B/login | grep -iE '^(location|cache-control)'                    # https://my.protechrise.com/sign-in, no-store (307)
curl -sI "$B/login?returnTo=/sponsor&token=t" | grep -i '^location'        # https://my.protechrise.com/sign-in?returnTo=%2Fsponsor
curl -sI "$B/sponsored?token=abc.DEF_1" | grep -i '^location'              # https://my.protechrise.com/sponsored/abc.DEF_1 (307)
curl -sI "$B/sponsored?token=../x" | grep -i '^location'                   # https://my.protechrise.com/sponsorship (token refused)
curl -sI $B/status | grep -i '^location'                                    # https://my.protechrise.com/sign-in (307)
curl -sI $B/dashboard | grep -i '^location'                                 # https://my.protechrise.com/admin (307)
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' $B/r/does-not-exist  # same answer as the legacy app gives today
curl -s -o /dev/null -w '%{http_code}\n' "$B/claim?token=invalid"           # 404 or 410 from the legacy API, not this app's 404 page
curl -s -o /dev/null -w '%{http_code}\n' $B/api/tracks                      # 200 (proxied)
curl -sI $B/ | grep -iE '^(x-robots-tag|content-security-policy)'           # production: no x-robots-tag; CSP present
curl -s $B/robots.txt; curl -s $B/sitemap.xml | head -5                     # Allow, sitemap on https://protechrise.com
curl -sI $B/og-default.png | grep -iE '^(location|cache-control)'           # /opengraph-image, no-store (307)
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' $B/opengraph-image  # 200 image/png (no hash needed)
```

By hand: open the home page and one track page in a private window, submit nothing, and check the browser console
for CSP errors. Sign-in on `my.protechrise.com` is checked by the platform runbook.

## 6. Switchover day (15 Dec)

Each step has its check. If a check fails and the fix is not obvious within 15 minutes, roll back (section 7).

1. **Go / no-go.** The platform switch (platform #113) is done, `https://my.protechrise.com/sign-in` answers 200,
   and section 3 is all ticked. **No go** if `/join?token=` or `/referrer` would 404 without the owner's written
   acceptance on #75 (decisions 1 and 2), or if the apex edge rules (4.4) are not in place. Post the start time to the
   team.
   *Check:* `curl -s -o /dev/null -w '%{http_code}\n' https://my.protechrise.com/sign-in` is 200, and on the preview
   host `/join` and `/referrer` answer as decided (not 404, unless accepted).
2. **Final web variables (owner, Coolify).** In `protechrise-web-prod`: set `DEV_NOINDEX=false`, remove both
   `DEV_BASIC_AUTH_*` variables, keep the rest. Redeploy.
   *Check:* section 5 against `https://www-next.protechrise.com` without credentials; every line as expected.
3. **Move the domain (owner, Coolify).** In `protechrise-prod`, remove `https://protechrise.com` from Domains (keep
   `https://legacy.protechrise.com`) and redeploy. Then in `protechrise-web-prod`, set Domains to
   `https://protechrise.com,https://www-next.protechrise.com` and redeploy. If `www.protechrise.com` is on
   `protechrise-prod`, move it the same way. Expect about a minute of errors between the two redeploys.
   *Check:* `curl -s https://protechrise.com/api/health` reports `protechrise-web`;
   `curl -s https://legacy.protechrise.com/api/health` still reports the legacy app.
4. **Purge Cloudflare cache (owner).** Caching, Configuration, Purge Everything for `protechrise.com`.
   *Check:* section 5 against `https://protechrise.com`, every line as expected.
5. **Token links and webhooks.** Check each row of the token-link table in section 1 against what happens:
   - an expired `/status/verify?token=` ends on `my.protechrise.com/sign-in`;
   - a real `/r/<code>` 302s to `/application`, then 307s to `/apply`, with `ref_attribution` set;
   - `/referrer/verify` and `/join?token=` land where decisions 1 and 2 said.

   In the Paystack dashboard, confirm the webhook was repointed to `my.protechrise.com/api/webhooks/paystack` (the
   platform's step 1a) and the next delivery shows 200. For every sender still on the apex, check that the next
   delivery shows 200 and that rule 5 (4.4) matched it in Cloudflare, Security, Events.
6. **Search engines.** In Google Search Console, submit `https://protechrise.com/sitemap.xml` and inspect `/` and
   `/faq`: indexable, canonical `https://protechrise.com/...`.
7. **Watch for an hour.** Coolify logs of both apps; the legacy app should see only `/api/*` and the proxied token
   routes. Post "done" with the time.

A week later (#81): Search Console shows no new 404 or redirect errors; anything new goes into the map.

## 7. Rollback to the legacy app

Triggers: the home page or `/apply` is down, applications cannot be submitted, `/claim` or `/status/verify` fail,
webhooks are rejected, or anything the team cannot fix in 15 minutes.

1. **Owner, Coolify:** in `protechrise-web-prod` remove `https://protechrise.com` from Domains and redeploy. In
   `protechrise-prod` add `https://protechrise.com` back (keep `legacy.protechrise.com`) and redeploy. Move
   `www` back too if it was moved.
2. **Owner, Cloudflare:** Purge Everything for `protechrise.com`.
3. *Check:* `curl -s https://protechrise.com/api/health` reports the legacy app; `/`, `/faq`, `/application` and
   `/status` answer as before the switch; `curl -sI https://protechrise.com/login` has no `location` header.
4. Every flagged redirect, and the always-on `/application`, `/application.html` and `/scholarship` → `/apply`, was a
   307 with `no-store`, so none is cached. Only the always-on `*.html` → clean URL 308s may be cached, and the legacy
   app 301s those to the same clean URLs itself, so they cannot loop.
5. Tell the platform team: the platform switch does not depend on this one and can stay. Record what failed on #81.

If only the redirects are wrong (pages fine), there is a smaller lever: set `CUTOVER_REDIRECTS=false` on
`protechrise-web-prod` and restart. The always-on `.html` and `/application` redirects remain.

## 8. After it is stable (not on the day)

- Remove `www-next.protechrise.com` (Coolify domain, tunnel rule, CNAME).
- After hypercare, when a rollback to the legacy app is no longer possible: make the 307s permanent (the flagged map
  and `/application`, `/application.html`, `/scholarship`), together with the platform's token-link redirects (#552).
- Retire the proxied token routes as their links expire, and when the API moves to the platform, change `API_ORIGIN` /
  `PLATFORM_API_ROUTES` instead of the domain.
- When the legacy app is finally switched off, `legacy.protechrise.com` goes with it.

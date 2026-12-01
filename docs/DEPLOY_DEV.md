# Deploying to dev.protechrise.com

Status: DNS and Cloudflare Tunnel ingress for `dev.protechrise.com` and `dev-api.protechrise.com` already
exist (proxied CNAMEs to the shared tunnel, ingress to `localhost:80`). Nothing to add in Cloudflare DNS.
All work below happens in Coolify. Prod and staging must not be touched.

## 0. Before you start
- `dev.protechrise.com` currently serves the retired "Tech Rise Academy — Demo" app. This runbook replaces it.
- `dev-api.protechrise.com` currently serves a waitlist-api with no data. It was **not** verified to have an
  isolated database. Treat it as unsafe until step 1 confirms its own volume and test keys.

## 1. Dev waitlist-api (fresh, isolated)
Create a new application from `tech-rise-academy`, base directory `/waitlist-api` (same as staging), then:
1. Give it its **own** persistent volume mounted at `/data`. Never reuse the staging or prod volume.
2. Use Paystack **test** keys only, and set the email allowlist so no real applicant can be emailed.
3. Domain: either repoint `dev-api.protechrise.com` to this service (stop the old dev-api service first, do not
   delete it), or use a new hostname (needs a new CNAME and tunnel rule).
4. Verify: `curl https://dev-api.protechrise.com/api/health` returns ok, and the DB path differs from staging.

## 2. protechrise-web
1. New application, GitHub repo `OctoberCoder/protechrise-web`, branch **`main`** (checked 29 Nov 2026: the existing `protechrise-web-dev` app already tracks `main`). The webhook in section 5 deploys whatever branch this field names, so it must stay `main`.
2. Build pack: Dockerfile, base directory `/`, port `3100`, health check path `/api/health`.
3. Runtime variable `API_ORIGIN=https://dev-api.protechrise.com`. It is read at runtime by the proxy (`src/proxy.ts`), so no
   build argument is needed and the image builds without it.
4. Runtime variables: `SITE_URL=https://dev.protechrise.com`, `DEV_NOINDEX=true`, `DEV_BASIC_AUTH_USER`, `DEV_BASIC_AUTH_PASS` (choose a strong password).
   Also `LMS_ORIGIN` (the dev LMS origin, the same value as the dev waitlist-api's `LMS_DASHBOARD_URL`, for example `https://learn-dev.protechrise.com`). Without it the "Open the LMS" buttons on `/portal` and `/status` are not offered, by design.
   `TRUST_CLOUDFLARE` defaults to `true` (appropriate for the Cloudflare Tunnel ingress above so `CF-Connecting-IP` is forwarded instead of the local Docker/Traefik hop). Set `TRUST_CLOUDFLARE=false` only for environments not fronted by Cloudflare, and optionally set `PROXY_SHARED_SECRET` to match the backend once proxy-origin verification is enabled there.
5. Stop (do not delete) the old demo service that owns `dev.protechrise.com`, then set this service's domain to
   `https://dev.protechrise.com` and deploy.

## 3. Verify from outside
```bash
curl -s https://dev.protechrise.com/api/health                 # {"ok":true,"service":"protechrise-web"}
curl -s -o /dev/null -w "%{http_code}\n" https://dev.protechrise.com/          # 401 without credentials
curl -sI -u "$USER:$PASS" https://dev.protechrise.com/ | grep -i x-robots      # noindex, nofollow
```
Rollback: restart the stopped demo service and point its domain back to `dev.protechrise.com`.

## 4. Optional: let automation drive Coolify (security change, owner-only)
`coolify.protechrise.com` is behind Cloudflare Access, so API calls get an SSO redirect. To let a script use the
Coolify API token, the account owner can add a Cloudflare Access **service token** and attach a "Service Auth"
policy to the Coolify application (Zero Trust, Access, Service Auth). Send the resulting
`CF-Access-Client-Id` and `CF-Access-Client-Secret` headers with each request, and keep both in the keychain.
Scope the policy to the Coolify application only, and rotate the token if it is ever exposed.

## 5. Automatic deploys on every push to `main` (Coolify webhook)
Owner decision, 29 Nov 2026 (#227): dev deploys itself on every push to `main` through **Coolify's own GitHub webhook**. No deploy token
lives in GitHub, no workflow or runner takes part, and there is no paid GitHub plan. GitHub calls Coolify. Coolify checks the webhook's
signature, then pulls `main` with its deploy key and builds, exactly as a manual deploy does.

```
git push main ─► GitHub "push" webhook ─► https://coolify.protechrise.com/webhooks/source/github/events/manual
                 (signed, X-Hub-Signature-256)   Cloudflare: WAF allows GitHub's hook IPs only; Access bypass for this one path
                                                 └► Coolify checks the HMAC, finds the app for protechrise-web@main, deploys
```

**What this trades away (accepted by the owner):** Coolify deploys every push to `main`, **whether or not CI passes**. Dev may briefly
serve a commit that CI later fails. To see whether the commit on dev passed, check the commit's CI status on GitHub. To go back, redeploy
the previous deployment in Coolify (Deployments, pick the earlier one, Redeploy), or revert on `main`. Production and staging are
unaffected: their Coolify apps have no webhook secret, so no push reaches them.

**Dev holds no production secrets or data.** Its waitlist-api has its own database and test keys (section 1), and its basic-auth password is
not used anywhere else. Keep it that way: anyone who can push `main` can deploy to dev.

**How it is kept safe:**
- **No secret in GitHub Actions.** The only shared secret is the webhook's HMAC key. It is stored in the repository's webhook
  settings, which only repository admins can read, and in Coolify. A workflow on a branch cannot read it.
- **Only a correctly signed push deploys.** Coolify rejects a request whose `X-Hub-Signature-256` does not match the app's secret. The
  request also names the repository and branch, so at most it starts a dev deploy of what is already on `main`.
- **Only one path is public.** Everything else on `coolify.protechrise.com` (the UI and the API) stays behind Cloudflare Access.
  The bypass covers exactly `/webhooks/source/github/events/manual`.
- **Only GitHub can reach it.** A WAF custom rule blocks that path unless the method is `POST` and the source is one of GitHub's published
  webhook ranges. The signature is the real control; the IP rule stops anyone else from even reaching Coolify.

### One-time setup (owner)
1. **Coolify (dev app only):** open `protechrise-web-dev` (uuid `u84lfdikzuxvxsrhjlvhs7dy`).
   - **Check the branch is `main`** (General, Git Branch). Coolify matches a webhook on repository **and** branch, so with any other
     branch a push to `main` deploys nothing, and pushes to that other branch deploy instead.
   - Webhooks, "GitHub Webhook Secret": paste a new random secret (`openssl rand -hex 32`) and save. Store it in Infisical as
     `coolify-dev-github-webhook-secret`. Never paste it in chat, a file or a commit. Leave the production and staging apps without a secret.
   - Notifications: turn on **deployment failed** for this app, to the owner's email or Slack. A failed dev deploy no longer turns anything
     red on GitHub, so this is the only alarm.
2. **Cloudflare Access:** Zero Trust, Access, Applications, add a **self-hosted** application named "Coolify GitHub webhook". Domain:
   `coolify.protechrise.com`, path `webhooks/source/github/events/manual` (exact, no wildcard). Policy: action **Bypass**, include
   **Everyone**, because GitHub cannot send Access headers. A more specific path takes precedence over the existing Coolify application, so
   the UI and API stay protected. Step 5 checks that.
3. **Cloudflare WAF:** Security, WAF, Custom rules, add **"Coolify webhook: GitHub only"**, action **Block**:
   ```
   (http.host eq "coolify.protechrise.com" and starts_with(http.request.uri.path, "/webhooks/")
    and not (http.request.method eq "POST" and ip.src in {192.30.252.0/22 185.199.108.0/22 140.82.112.0/20 143.55.64.0/20
    9.234.106.48/28 9.234.98.160/28 9.234.98.176/28 2a0a:a440::/29 2606:50c0::/32}))
   ```
   The ranges come from `https://api.github.com/meta` (`hooks`, read 29 Nov 2026). The rule fails safe: if GitHub adds a range, its
   deliveries get a 403 and dev stops updating; nothing opens up. Re-read the list monthly, alongside the Paystack list in
   protechrise-platform's `docs/infra/cutover-edge.md`, and record the date. A missed range shows as a 403 in the webhook's "Recent
   Deliveries" and as no new Coolify deployment.
4. **GitHub (repository admin):** protechrise-web, Settings, Webhooks, Add webhook:
   - Payload URL `https://coolify.protechrise.com/webhooks/source/github/events/manual`
   - Content type `application/json`
   - The secret from step 1
   - SSL verification on
   - "Just the push event"
   - Active.
5. **Check it, and paste the results into the PR or the decisions log:**
   - **A real deploy:** push a commit to `main` (a docs change is enough). Coolify, Deployments must show a new deployment for that commit
     (note its ID), and `https://dev.protechrise.com` must then serve it. **Judge by the deployment, not by GitHub's delivery status.**
     Coolify answers `200` even when it refuses a delivery, with the body `{"status":"failed","message":"No matching application or invalid
     signature."}` (checked on Coolify 4.7.10, 29 Nov). So open the delivery's response body if no deployment appears: that message means the
     secret, or the app's repository and branch, do not match.
   - **Other branches don't deploy:** push a throwaway branch. Its delivery arrives, but no deployment starts. Delete the branch.
   - **Only GitHub gets through:** from a non-GitHub machine, `curl -s -o /dev/null -w '%{http_code}\n' -X POST
     https://coolify.protechrise.com/webhooks/source/github/events/manual` prints Cloudflare's `403`, not Coolify's `200`.
   - **The rest of Coolify is still protected:** `https://coolify.protechrise.com/` in a private window still asks for the Access login.
6. **Only after step 5 passes, remove what the old plan needed.** Until then the old path stays available as a fallback.
   - Settings, Secrets and variables, Actions: delete the repository secrets `COOLIFY_DEV_DEPLOY_TOKEN` and `TS_OAUTH_SECRET`.
   - Revoke that Tailscale OAuth client in the Tailscale admin, and remove the `tag:ci` rule if nothing else uses it.
   - Revoke the Coolify API token that `COOLIFY_DEV_DEPLOY_TOKEN` held, if it isn't used elsewhere.

**Step 5 results, 30 Nov 2026** (this replaces the one-off "smoke test" note that commit `2cc512b` added to `main`):
- **A real deploy:** pushing `2cc512b` to `main` produced Coolify deployment `toev3ytymrah` (source: webhook), finished at 08:12 UTC.
  The next push to `main`, `d513284`, deployed the same way at 10:11 UTC.
- **Other branches don't deploy:** Dependabot pushed a branch at 08:21 UTC (web #230); no deployment followed it.
- **Only GitHub gets through:** a `POST` to the webhook path from a non-GitHub machine got Cloudflare's `403`.
- **The rest of Coolify is still protected:** `https://coolify.protechrise.com/` redirects to the Cloudflare Access login.

**To rotate the secret:** generate a new one, save it in Coolify and in the GitHub webhook one straight after the other (deliveries in between
are refused, so push nothing in that minute), update Infisical, then push a docs change and confirm a deployment appears.

**To pause auto-deploys:** in GitHub, untick "Active" on the webhook, or clear the secret in Coolify. Manual deploys from Coolify work as
before. **To stop for good:** delete the webhook in GitHub and the secret in Coolify, then remove the Access application and the WAF rule.

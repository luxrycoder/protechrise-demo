/**
 * Legacy URL compatibility. Emails already sent contain links that the legacy waitlist-api answers
 * itself, outside /api: magic-link verification, claim redirects to Paystack, referral links, the
 * community hand-off. They must keep working when the new front-end serves the same hostname.
 *
 * This file is the single source of truth, used by the proxy (src/proxy.ts), the redirects
 * (next.config.ts) and robots.txt. The human-readable map is docs/LEGACY_URLS.md.
 *
 * It must stay free of imports and environment access: next.config.ts loads it at build time.
 */

/**
 * Server-side routes the legacy API answers and the new front-end must forward unchanged
 * (any method: /status/verify is a GET page and a POST confirmation). Exact matches only.
 *
 * Deliberately NOT listed: /status, /referrer, /claim/start and /claim/confirmed. Those are pages the
 * new front-end owns (or will own); the API's redirects land the browser on them.
 */
const PROXIED_EXACT_PATHS: ReadonlySet<string> = new Set([
  "/status/verify",
  "/referrer/verify",
  "/claim",
  "/community",
  "/community/pod",
]);

/** Referral links: random [A-Za-z0-9] codes or admin-chosen [a-z0-9-] codes, at most 64 characters. */
const REFERRAL_PATH = /^\/r\/[A-Za-z0-9-]{1,64}$/;

export function isProxiedLegacyPath(pathname: string): boolean {
  return PROXIED_EXACT_PATHS.has(pathname) || REFERRAL_PATH.test(pathname);
}

export type LegacyRedirect = { readonly source: string; readonly destination: string; readonly permanent: boolean };

/**
 * Legacy page URLs whose content now lives elsewhere. The legacy server also redirects to
 * /application (for example after /r/<code>), so /application must land on the new form.
 * Query strings are preserved by Next, so /application?ref=x becomes /apply?ref=x.
 *
 * Permanent (308) only where the legacy app sends the same URL to the same place itself (it 301s every
 * `*.html` to the clean URL), so a browser that cached the redirect still works after a rollback.
 * The rest are temporary (307, `Cache-Control: no-store`, sent by src/proxy.ts): legacy `/apply` 302s to `/application`, so a cached
 * permanent `/application` to `/apply` would loop after a rollback (review on #229). Make them permanent
 * only after hypercare, once a rollback is no longer possible.
 */
export const LEGACY_REDIRECTS: readonly LegacyRedirect[] = [
  { source: "/application", destination: "/apply", permanent: false },
  { source: "/application.html", destination: "/apply", permanent: false },
  { source: "/scholarship", destination: "/apply", permanent: false },
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/faq.html", destination: "/faq", permanent: true },
  { source: "/privacy.html", destination: "/privacy", permanent: true },
  { source: "/refund-policy.html", destination: "/refund-policy", permanent: true },
];

/** The temporary legacy redirect for a path (exact match), or null. src/proxy.ts sends it as 307 with no-store. */
export function temporaryLegacyRedirect(pathname: string): string | null {
  return LEGACY_REDIRECTS.find((r) => !r.permanent && r.source === pathname)?.destination ?? null;
}

/** Paths kept out of search engines: the API, and token-bearing or personal pages. Prefix matches. */
export const ROBOTS_DISALLOWED_PATHS: readonly string[] = [
  "/api/",
  "/status",
  "/portal",
  "/referrer",
  "/claim",
  "/r/",
  "/community",
];

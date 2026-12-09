/**
 * #75 / #81: where every public legacy URL on protechrise.com lives after the 15 Dec 2026 switchover.
 *
 * The legacy site (tech-rise-academy waitlist-api, Coolify app `protechrise-prod`) answers these paths today. When
 * this app takes over the hostname, each one is either served here, forwarded to the legacy API as now, redirected on
 * this host, sent to the platform (my.protechrise.com), or deliberately left to 404. The runbook is docs/CUTOVER.md;
 * the inventory this must cover is tests/fixtures/legacy-public-paths.json (checked by tests/cutover-map.test.ts).
 *
 * The redirects here are OFF unless CUTOVER_REDIRECTS=true (read at request time in src/proxy.ts), so they can be
 * switched on and off without a rebuild. The always-on .html aliases stay in LEGACY_REDIRECTS (legacy-routes.ts).
 *
 * Free of imports and environment access, like legacy-routes.ts.
 */

export type CutoverHandling =
  /** This app serves a page or file at exactly this path. */
  | "web"
  /** Forwarded unchanged to the legacy API by the existing proxy (src/lib/legacy-routes.ts). */
  | "proxy"
  /** Temporary (307) redirect to `to` on this host; the query string is kept. */
  | "redirect"
  /** The page is retired here: temporary (307) redirect to the nearest page on this host (`to`), query kept. */
  | "retire"
  /** Temporary (307) redirect to `to` on the platform host. No part of the request is copied, except a vetted token. */
  | "platform"
  /** Nothing serves it any more; a 404 is the right answer (unlinked build assets). */
  | "gone"
  /** Not decided yet: no handling, so it 404s. Must be settled before switchover (see `issue`). */
  | "decision";

export type CutoverEntry = {
  /** Exact path, or a pattern: `:name` is one segment, `:rest*` is one or more segments. */
  readonly path: string;
  readonly handling: CutoverHandling;
  /** Destination path for redirect, retire and platform. `:token` is filled from the `?token=` query value. */
  readonly to?: string;
  readonly note: string;
  /** Tracking issue, e.g. "web#90" or "platform#73". Required for "decision". */
  readonly issue?: string;
};

const html = (page: string, to: string, handling: CutoverHandling = "redirect"): CutoverEntry => ({
  path: `${page}.html`,
  handling,
  to,
  note: "old .html spelling",
});

export const CUTOVER_MAP: readonly CutoverEntry[] = [
  // Marketing pages: served here.
  { path: "/", handling: "web", note: "home page; check the hard-coded campaign numbers first (web#22)" },
  html("/index", "/"),
  { path: "/faq", handling: "web", note: "FAQ" },
  html("/faq", "/faq"),
  { path: "/privacy", handling: "web", note: "privacy policy (web#228 re-syncs the text)" },
  html("/privacy", "/privacy"),
  { path: "/refund-policy", handling: "web", note: "refund policy" },
  html("/refund-policy", "/refund-policy"),
  { path: "/find-my-track", handling: "web", note: "track finder" },
  html("/find-my-track", "/find-my-track"),
  { path: "/tracks", handling: "web", note: "track catalogue" },
  html("/tracks", "/tracks"),
  { path: "/tracks/:slug", handling: "web", note: "track page; slugs come from the same /api/tracks" },
  { path: "/tracks/_track.html", handling: "retire", to: "/tracks", note: "legacy track template, never linked" },
  { path: "/apply", handling: "web", note: "application form (legacy /apply was a 302 to /application)" },
  { path: "/application", handling: "redirect", to: "/apply", note: "always on (LEGACY_REDIRECTS); /r/<code> lands here" },
  html("/application", "/apply"),
  { path: "/scholarship", handling: "redirect", to: "/apply", note: "always on (LEGACY_REDIRECTS)" },
  { path: "/thank-you", handling: "web", note: "after applying" },
  html("/thank-you", "/thank-you"),
  { path: "/newsletter-unsubscribe", handling: "web", note: "emailed unsubscribe link (?token=)" },
  html("/newsletter-unsubscribe", "/newsletter-unsubscribe"),
  { path: "/unsubscribed", handling: "web", note: "after unsubscribing" },
  html("/unsubscribed", "/unsubscribed"),
  { path: "/404.html", handling: "retire", to: "/", note: "legacy error page" },

  // Claim pages the legacy API redirects to: built here (web#42, web#43).
  { path: "/claim/start", handling: "web", note: "policy-before-pay page, reached from /claim" },
  html("/claim/start", "/claim/start"),
  { path: "/claim/confirmed", handling: "web", note: "Paystack return URL (?ref=)" },
  html("/claim/confirmed", "/claim/confirmed"),

  // Server-side routes the legacy API answers: forwarded unchanged, as today.
  { path: "/status/verify", handling: "proxy", note: "applicant magic link already emailed" },
  { path: "/referrer/verify", handling: "proxy", note: "referrer magic link already emailed" },
  { path: "/claim", handling: "proxy", note: "award email -> Paystack checkout" },
  { path: "/r/:code", handling: "proxy", note: "referral link; sets the attribution cookie, 302 to /application" },
  { path: "/community", handling: "proxy", note: "after payment -> community login" },
  { path: "/community/pod", handling: "proxy", note: "status page -> learner's pod" },
  {
    path: "/discourse/sso",
    handling: "decision",
    note: "the legacy README says DiscourseConnect calls it, but app.js has no such route (checked 28 Nov, as web#90 found). Confirm the Discourse setting does not point here",
    issue: "platform#33",
  },

  // Applicant, student, sponsor and staff flows: on the platform.
  { path: "/status", handling: "platform", to: "/sign-in", note: "same as W-03 (PLATFORM_SIGNIN_ORIGIN)" },
  html("/status", "/sign-in", "platform"),
  { path: "/portal", handling: "platform", to: "/sign-in", note: "same as W-03 (PLATFORM_SIGNIN_ORIGIN)" },
  html("/portal", "/sign-in", "platform"),
  { path: "/login", handling: "platform", to: "/sign-in", note: "staff sign-in; platform maps /login the same way" },
  html("/login", "/sign-in", "platform"),
  { path: "/set-password", handling: "platform", to: "/sign-in", note: "legacy invite links are signed by the legacy app and do not carry over" },
  html("/set-password", "/sign-in", "platform"),
  { path: "/reset-password", handling: "platform", to: "/forgot-password", note: "legacy reset links expire in 1 hour; start again on the platform" },
  html("/reset-password", "/forgot-password", "platform"),
  { path: "/dashboard", handling: "platform", to: "/admin", note: "staff dashboard" },
  html("/dashboard", "/admin", "platform"),
  { path: "/dashboard/:rest*", handling: "platform", to: "/admin", note: "staff dashboard sections" },
  { path: "/sponsor", handling: "platform", to: "/sponsorship", note: "sponsor landing page (in the legacy sitemap)" },
  html("/sponsor", "/sponsorship", "platform"),
  { path: "/sponsor-portal", handling: "platform", to: "/sponsor/dashboard", note: "emailed sponsor token link; the legacy token is dropped and the sponsor signs in on the platform" },
  html("/sponsor-portal", "/sponsor/dashboard", "platform"),
  { path: "/sponsor-thank-you", handling: "platform", to: "/sponsor/dashboard", note: "after a sponsor payment" },
  html("/sponsor-thank-you", "/sponsor/dashboard", "platform"),
  { path: "/sponsored", handling: "platform", to: "/sponsored/:token", note: "sponsored-student link; query token becomes a path token (platform C-15)" },
  html("/sponsored", "/sponsored/:token", "platform"),

  // Not decided: who serves these after 15 Dec.
  {
    path: "/join",
    handling: "decision",
    note: "cohort join link (?token=). A legacy static page over /api/join/info and /api/join/confirm (already proxied); no page here or on the platform",
    issue: "platform#73",
  },
  { path: "/join.html", handling: "decision", note: "as /join", issue: "platform#73" },
  {
    path: "/referrer",
    handling: "decision",
    note: "referrer portal. /referrer/verify lands here; web#44 moved it to the platform, whose map still says web; no page exists on either",
    issue: "platform#78",
  },
  { path: "/referrer.html", handling: "decision", note: "as /referrer", issue: "platform#78" },
  {
    path: "/become-a-referrer",
    handling: "decision",
    note: "referrer sign-up (in the legacy sitemap). Keep the referral programme after 15 Dec, or retire to /?",
    issue: "platform#78",
  },
  { path: "/become-a-referrer.html", handling: "decision", note: "as /become-a-referrer", issue: "platform#78" },

  // Files.
  { path: "/robots.txt", handling: "web", note: "generated by src/app/robots.ts" },
  { path: "/sitemap.xml", handling: "web", note: "generated by src/app/sitemap.ts" },
  { path: "/og-default.png", handling: "retire", to: "/opengraph-image", note: "social cards cached by other sites" },
  { path: "/apple-touch-icon.png", handling: "retire", to: "/apple-icon.png", note: "home-screen icon" },
  { path: "/favicon.svg", handling: "retire", to: "/icon.png", note: "favicon" },
  { path: "/favicon-48.png", handling: "retire", to: "/icon.png", note: "favicon" },
  { path: "/favicon-96.png", handling: "retire", to: "/icon.png", note: "favicon" },
  { path: "/favicon-192.png", handling: "retire", to: "/icon.png", note: "favicon" },
  { path: "/favicon-512.png", handling: "retire", to: "/icon.png", note: "favicon" },
  { path: "/images/hero/:rest*", handling: "web", note: "copied to public/images/hero (s7.webp was not; it 404s)" },
  { path: "/images/tracks/:rest*", handling: "web", note: "copied to public/images/tracks" },
  { path: "/assets/:rest*", handling: "gone", note: "legacy page scripts and styles; only the legacy pages load them" },
  { path: "/vendor/:rest*", handling: "gone", note: "legacy Chart.js and Sentry bundles" },
  { path: "/data/:rest*", handling: "gone", note: "geo data; bundled from src/data here" },
  { path: "/consent.js", handling: "gone", note: "legacy consent script" },
  { path: "/sentry-init.js", handling: "gone", note: "legacy Sentry boot script" },
];

const SEGMENT = "[^/]+";

function toRegExp(pattern: string): RegExp {
  const body = pattern
    .split("/")
    .map((part) => {
      if (part.endsWith("*") && part.startsWith(":")) return `${SEGMENT}(?:/${SEGMENT})*`;
      if (part.startsWith(":")) return SEGMENT;
      return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return new RegExp(`^${body}$`);
}

const COMPILED = CUTOVER_MAP.map((entry) => ({ entry, re: toRegExp(entry.path) }));

/** The entry that covers `pathname`: an exact path wins over a pattern. Null when the legacy site never served it. */
export function findCutoverEntry(pathname: string): CutoverEntry | null {
  const exact = CUTOVER_MAP.find((e) => e.path === pathname);
  if (exact) return exact;
  return COMPILED.find(({ entry, re }) => entry.path.includes(":") && re.test(pathname))?.entry ?? null;
}

/**
 * The sponsored-student token check, kept identical to the platform's `sponsoredLocation`
 * (protechrise-platform `src/domain/cutover/legacy-redirect.ts`), so a token the platform accepts on
 * my.protechrise.com is accepted on protechrise.com too (platform #552). Anything else is not forwarded.
 */
const TOKEN = /^[A-Za-z0-9._~-]{1,512}$/;

function sponsoredToken(raw: string | null): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return null;
  }
  if (decoded.includes("/") || decoded.includes("\\") || decoded.includes("..")) return null;
  return TOKEN.test(decoded) ? encodeURIComponent(decoded) : null;
}

export type CutoverRedirect = { readonly location: string; readonly status: 307 };

/**
 * The redirect for a request when CUTOVER_REDIRECTS is on, or null (served here, proxied, gone or undecided).
 *
 * Every redirect here is a 307, sent with `Cache-Control: no-store` by the proxy, so nothing is cached by browsers and
 * a rollback undoes all of them at once (review on #229). Make them permanent only once the final state is agreed.
 * Same-host redirects keep the query string. Platform redirects carry nothing from the request except a token that
 * passes the platform's own token check, and `/login`'s `returnTo` when it is a same-site path (platform #552; the
 * platform's sign-in page validates it again), so they cannot become an open redirect. With no platform origin they
 * are skipped (the path 404s rather than pointing somewhere wrong). The always-on LEGACY_REDIRECTS in next.config are
 * 308 only where that is safe after a rollback (see legacy-routes.ts).
 */
export function cutoverRedirect(pathname: string, search: string, platformOrigin: string | null): CutoverRedirect | null {
  const entry = findCutoverEntry(pathname);
  if (!entry?.to) return null;
  if (entry.handling === "redirect" || entry.handling === "retire") {
    return { location: `${entry.to}${search}`, status: 307 };
  }
  if (entry.handling !== "platform" || !platformOrigin) return null;
  if (entry.to.includes(":token")) {
    const token = sponsoredToken(new URLSearchParams(search).get("token"));
    const path = token ? entry.to.replace(":token", token) : "/sponsorship";
    return { location: `${platformOrigin}${path}`, status: 307 };
  }
  const returnTo = entry.path.startsWith("/login") ? sameSitePath(new URLSearchParams(search).get("returnTo")) : null;
  const query = returnTo ? `?${new URLSearchParams({ returnTo })}` : "";
  return { location: `${platformOrigin}${entry.to}${query}`, status: 307 };
}

/** A path on the same site (`/x`, never `//host`, `/\\host` or a full URL), or null. */
function sameSitePath(raw: string | null): string | null {
  if (!raw || raw.length > 512 || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return null;
  return /[\u0000-\u001f\u007f\\]/.test(raw) ? null : raw;
}

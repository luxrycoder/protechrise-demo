/**
 * Pages where analytics must never load: their address carries a token or payment reference, or they are personal
 * signed-in pages. Matched by path because a parameter name alone is ambiguous (`ref` is a payment reference on
 * /claim/confirmed but a harmless referral code on /apply).
 *
 * Keep this file free of imports and environment access: next.config.ts loads it at build time.
 */
export const ANALYTICS_BLOCKED_PATHS: readonly string[] = [
  "/claim",
  "/newsletter-unsubscribe",
  "/status",
  "/portal",
  "/referrer",
  "/sponsored",
  "/join",
];

/** Second layer, for a token on any other page. */
const SENSITIVE_PARAMS: ReadonlySet<string> = new Set(["token", "reference", "trxref", "code"]);

export function isAnalyticsBlockedPath(pathname: string): boolean {
  return ANALYTICS_BLOCKED_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/** True when the address must never reach analytics. An address that cannot be parsed is treated as blocked. */
export function isAnalyticsBlockedUrl(href: string): boolean {
  try {
    const url = new URL(href);
    if (isAnalyticsBlockedPath(url.pathname)) return true;
    return [...url.searchParams.keys()].some((key) => SENSITIVE_PARAMS.has(key.toLowerCase()));
  } catch {
    return true;
  }
}

/** True when the visitor came from a blocked page of this site, so `document.referrer` may hold its token. */
export function isAnalyticsBlockedReferrer(referrer: string, origin: string): boolean {
  if (!referrer) return false;
  try {
    return new URL(referrer).origin === origin && isAnalyticsBlockedUrl(referrer);
  } catch {
    return true;
  }
}

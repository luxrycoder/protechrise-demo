/**
 * W-03: sign-in lives on the platform host (ADR-0009, Option 1). This site holds no login code, session or cookie; the
 * old applicant routes just send the visitor to the platform's sign-in page.
 *
 * The destination is `<origin>/sign-in` and nothing else: no part of the request (path, query, a `next` value) is
 * copied into it, so it cannot be turned into an open redirect, and a token in an old emailed link is never forwarded.
 */
const LEGACY_APPLICANT_ROUTES = ["/status", "/portal"] as const;
const SIGN_IN_PATH = "/sign-in";

/** The magic-link page and its confirmation: emailed links already sent must keep working until the legacy API is retired. */
const KEPT_ON_LEGACY = ["/status/verify"] as const;

/** Next does not decode the path it hands the proxy but may when routing, so match on the decoded spelling too. */
function decoded(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

function isRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname === `${route}/` || pathname.startsWith(`${route}/`);
}

function isLegacyApplicantRoute(pathname: string): boolean {
  const candidates = [pathname, decoded(pathname)];
  if (candidates.some((path) => KEPT_ON_LEGACY.some((route) => isRoute(path, route)))) return false;
  return candidates.some((path) => LEGACY_APPLICANT_ROUTES.some((route) => isRoute(path, route)));
}

/** The platform sign-in address for an old applicant route, or null (not one of those routes, or no platform origin set). */
export function platformSignInRedirect(pathname: string, platformOrigin: string | null): string | null {
  if (!platformOrigin || !isLegacyApplicantRoute(pathname)) return null;
  return `${platformOrigin}${SIGN_IN_PATH}`;
}

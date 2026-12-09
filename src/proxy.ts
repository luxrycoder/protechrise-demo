import { NextResponse, type NextRequest } from "next/server";
import { proxyTarget } from "@/lib/api-proxy";
import { cutoverRedirect } from "@/lib/cutover-map";
import { buildCsp, CSP_HEADER, CSP_REPORT_ONLY_HEADER, generateNonce } from "@/lib/csp";
import { evaluateGate } from "@/lib/dev-gate";
import { parseEnv } from "@/lib/env";
import { buildProxyHeaders } from "@/lib/forwarded-ip";
import { temporaryLegacyRedirect } from "@/lib/legacy-routes";
import { platformSignInRedirect } from "@/lib/platform-signin";

const env = parseEnv(process.env);
const ROBOTS_NOINDEX = "noindex, nofollow";

// A typo here would silently leave the old sign-in pages live, so say so once at startup (the value is an origin, not a secret).
if (process.env.PLATFORM_SIGNIN_ORIGIN && !env.platformSignInOrigin) {
  console.warn("PLATFORM_SIGNIN_ORIGIN is set but is not a valid origin (https, no path, query or credentials): /status and /portal are NOT redirected.");
}

/**
 * A same-host redirect target. Next's middleware adapter rejects a relative Location (500, "Invalid URL") but turns a
 * same-origin absolute one back into a relative path in the response, so the visitor's https is kept even though,
 * behind the tunnel, the request URL here can say http.
 */
function sameHost(request: NextRequest, path: string): URL {
  return new URL(path, request.nextUrl);
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const decision = evaluateGate(
    { noindex: env.noindex, basicAuth: env.basicAuth },
    request.headers.get("authorization"),
    pathname,
  );

  if (!decision.allow) {
    const denied = new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="ProTech Rise dev", charset="UTF-8"' },
    });
    if (decision.noindex) denied.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return denied;
  }

  // Always on: legacy URLs that moved but must stay reversible (/application → /apply). 307 and uncached, so a browser
  // never keeps one after a rollback to the legacy app, whose /apply 302s back to /application (#229).
  const moved = temporaryLegacyRedirect(pathname);
  if (moved) {
    const redirected = NextResponse.redirect(sameHost(request, `${moved}${search}`), 307);
    redirected.headers.set("Cache-Control", "no-store");
    if (decision.noindex) redirected.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return redirected;
  }

  // W-03: sign-in lives on the platform host. Off unless PLATFORM_SIGNIN_ORIGIN is set; temporary (307) so it can be reversed.
  const signIn = platformSignInRedirect(pathname, env.platformSignInOrigin);
  if (signIn) {
    const redirected = NextResponse.redirect(signIn, 307);
    redirected.headers.set("Cache-Control", "no-store");
    if (decision.noindex) redirected.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return redirected;
  }

  // #75: switchover redirects for legacy URLs (docs/CUTOVER.md). Off unless CUTOVER_REDIRECTS=true.
  if (env.cutoverRedirects) {
    const mapped = cutoverRedirect(pathname, search, env.platformSignInOrigin);
    if (mapped) {
      const target = mapped.location.startsWith("/") ? sameHost(request, mapped.location) : mapped.location;
      const redirected = NextResponse.redirect(target, mapped.status);
      redirected.headers.set("Cache-Control", "no-store");
      if (decision.noindex) redirected.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
      return redirected;
    }
  }

  // Same-origin proxy to this environment's backend(s), so cookies and CSRF stay same-origin.
  // Per-route platform/legacy selection and the kill switch live in env.apiSeam (W-01).
  const target = proxyTarget(env.apiSeam, pathname, search);
  if (target) {
    // API calls return data, not documents, so there is no page for a CSP to protect.
    const proxyHeaders = buildProxyHeaders(request.headers, {
      trustCloudflare: env.trustCloudflare,
      proxySharedSecret: env.proxySharedSecret,
      stripAuthorization: env.basicAuth !== null,
    });
    const rewritten = NextResponse.rewrite(new URL(target), { request: { headers: proxyHeaders } });
    if (decision.noindex) rewritten.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return rewritten;
  }

  // Next's own endpoints (the dev hot-reload socket at /_next/hmr, build assets) are not pages: leave them untouched.
  if (pathname.startsWith("/_next/")) {
    const internal = NextResponse.next();
    if (decision.noindex) internal.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
    return internal;
  }

  // Pages: a fresh nonce per request. Next.js reads it from the request's CSP header while rendering and
  // stamps it on its own scripts and styles; the response header is what the browser enforces.
  const nonce = generateNonce();
  const policy = buildCsp({ nonce, isDev: process.env.NODE_ENV === "development" });
  const cspHeader = env.cspReportOnly ? CSP_REPORT_ONLY_HEADER : CSP_HEADER;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set(cspHeader, policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(cspHeader, policy);
  if (decision.noindex) response.headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

import { isProxiedLegacyPath } from "@/lib/legacy-routes";

const API_PREFIX = "/api/";
/** Routes served by this app itself; they must never be forwarded to the API. */
const LOCAL_API_PATHS: readonly string[] = ["/api/health"];

export type ApiSeamConfig = {
  /** Always available; every route falls back here when the platform isn't reachable for it. */
  readonly legacyOrigin: string;
  /** Origin of the platform API. Null until the platform has something to serve. */
  readonly platformOrigin: string | null;
  /**
   * Path prefixes (matched against the request pathname, including `/api/`) that are cut over to
   * the platform. Empty until a route is explicitly migrated. Checked with `startsWith`, so list
   * the most specific prefix for a route (`/api/applications/status`, not `/api/applications`) if
   * only part of a family has moved.
   */
  readonly platformRoutes: readonly string[];
  /**
   * Kill switch. When true, every route is forwarded to legacy regardless of `platformRoutes` —
   * the rollback lever for a bad platform deploy. Does not require a redeploy: wire this to an env
   * var read at request time (see src/proxy.ts), not a build-time constant.
   */
  readonly forceLegacy: boolean;
};

function targetOrigin(config: ApiSeamConfig, pathname: string): string {
  if (config.forceLegacy) return config.legacyOrigin;
  if (!config.platformOrigin) return config.legacyOrigin;
  const onPlatform = config.platformRoutes.some((prefix) => pathname.startsWith(prefix));
  return onPlatform ? config.platformOrigin : config.legacyOrigin;
}

/**
 * Decide where a request should be proxied. Returns the absolute target URL, or null when the
 * request belongs to this app. Origins are fixed (taken from configuration, never from the
 * request), so a crafted path cannot redirect the proxy to another host.
 *
 * Two kinds of path are forwarded: everything under /api/ (except this app's own routes), and the
 * explicit allow-list of legacy server-side routes in src/lib/legacy-routes.ts. Nothing else is,
 * so this is not an open proxy.
 *
 * Per-route backend selection (W-01): a path goes to the platform only if `platformRoutes` lists a
 * matching prefix AND `platformOrigin` is set AND `forceLegacy` is false. Any one of those being
 * false/unset routes to legacy — migrating a route is additive (list it) and reversible (unlist it,
 * or flip the kill switch), never a behavior change to routes not listed.
 *
 * This runs per request in the proxy (src/proxy.ts) so configuration is a runtime setting; it is
 * not baked into the build the way next.config rewrites are.
 */
export function proxyTarget(config: ApiSeamConfig, pathname: string, search: string): string | null {
  if (LOCAL_API_PATHS.includes(pathname)) return null;
  if (!pathname.startsWith(API_PREFIX) && !isProxiedLegacyPath(pathname)) return null;
  return `${targetOrigin(config, pathname)}${pathname}${search}`;
}

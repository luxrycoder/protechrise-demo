/**
 * Authoritative client-IP resolution and header sanitization for the Next.js -> backend proxy (#71).
 *
 * Prevents external callers from spoofing X-Forwarded-For / CF-Connecting-IP / X-Protechrise-Proxy-Secret
 * when traffic is proxied through src/proxy.ts.
 */

export type ForwardedIpOptions = {
  /** Trust CF-Connecting-IP only when traffic is strictly fronted by Cloudflare. */
  readonly trustCloudflare: boolean;
  /** Optional shared secret attached as x-protechrise-proxy-secret so the backend verifies proxy origin. */
  readonly proxySharedSecret: string | null;
  /**
   * Drop the Authorization header. Set when the dev gate is on: its Basic credential was consumed here, and no backend
   * reads Authorization from a browser, so forwarding it would only put a shared password into backend logs (#72).
   */
  readonly stripAuthorization?: boolean;
};

const IPV4_PART = "(?:(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)";
const IPV4_RE = new RegExp(`^${IPV4_PART}$`);
const IPV4_MAPPED_IPV6_RE = new RegExp(`^::ffff:${IPV4_PART}$`, "i");
const IPV6_RE = /^[0-9a-fA-F:]{2,45}$/;

function isValidIp(candidate: string): boolean {
  const ip = candidate.trim();
  if (!ip) return false;
  if (IPV4_RE.test(ip)) return true;
  if (IPV4_MAPPED_IPV6_RE.test(ip)) return true;
  if (ip.includes(":") && IPV6_RE.test(ip)) return true;
  return false;
}

function firstValid(raw: string | null): string | null {
  if (!raw) return null;
  const candidate = raw.split(",")[0]?.trim() ?? "";
  return isValidIp(candidate) ? candidate : null;
}

function lastValid(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.split(",").map((part) => part.trim()).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const candidate = parts[i];
    if (candidate && isValidIp(candidate)) return candidate;
  }
  return null;
}

/**
 * Resolve the authoritative client IP from incoming edge headers.
 * Uses CF-Connecting-IP when behind Cloudflare, otherwise the rightmost X-Forwarded-For entry
 * (appended by our edge reverse proxy, not the client-spoofable leftmost entry), falling back to X-Real-IP.
 */
export function parseClientIp(headers: Headers, { trustCloudflare }: Pick<ForwardedIpOptions, "trustCloudflare">): string | null {
  if (trustCloudflare) {
    const cfIp = firstValid(headers.get("cf-connecting-ip"));
    if (cfIp) return cfIp;
  }
  const xffIp = lastValid(headers.get("x-forwarded-for"));
  if (xffIp) return xffIp;
  return firstValid(headers.get("x-real-ip"));
}

/**
 * Produce sanitized request headers for proxied backend calls so spoofed forwarding headers
 * from external callers never reach waitlist-api or protechrise-platform.
 */
export function buildProxyHeaders(incoming: Headers, options: ForwardedIpOptions): Headers {
  const headers = new Headers(incoming);
  const clientIp = parseClientIp(incoming, options);

  headers.delete("x-forwarded-for");
  headers.delete("x-real-ip");
  headers.delete("forwarded");
  headers.delete("cf-connecting-ip");
  headers.delete("x-protechrise-proxy-secret");
  if (options.stripAuthorization) headers.delete("authorization");

  if (clientIp) {
    headers.set("x-forwarded-for", clientIp);
    headers.set("x-real-ip", clientIp);
    if (options.trustCloudflare) {
      headers.set("cf-connecting-ip", clientIp);
    }
  }

  if (options.proxySharedSecret) {
    headers.set("x-protechrise-proxy-secret", options.proxySharedSecret);
  }

  return headers;
}

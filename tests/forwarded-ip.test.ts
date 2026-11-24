import { describe, expect, test } from "vitest";
import { buildProxyHeaders, parseClientIp } from "@/lib/forwarded-ip";

describe("parseClientIp (#71)", () => {
  test("takes the rightmost X-Forwarded-For entry (added by the edge proxy), ignoring spoofed leftmost entries", () => {
    const headers = new Headers({
      "x-forwarded-for": "198.51.100.99, 203.0.113.42",
    });
    expect(parseClientIp(headers, { trustCloudflare: false })).toBe("203.0.113.42");
  });

  test("prefers cf-connecting-ip only when trustCloudflare is enabled", () => {
    const headers = new Headers({
      "cf-connecting-ip": "198.51.100.7",
      "x-forwarded-for": "203.0.113.42",
    });
    expect(parseClientIp(headers, { trustCloudflare: true })).toBe("198.51.100.7");
    expect(parseClientIp(headers, { trustCloudflare: false })).toBe("203.0.113.42");
  });

  test("falls back to x-real-ip and handles IPv6 and IPv4-mapped IPv6 addresses", () => {
    const headers = new Headers({ "x-real-ip": "2001:db8::1" });
    expect(parseClientIp(headers, { trustCloudflare: false })).toBe("2001:db8::1");

    const mapped = new Headers({ "x-forwarded-for": "::ffff:203.0.113.9" });
    expect(parseClientIp(mapped, { trustCloudflare: false })).toBe("::ffff:203.0.113.9");
  });

  test("preserves visitor IP for Cloudflare Tunnel headers (CF-Connecting-IP + Docker hop in XFF)", () => {
    const headers = new Headers({
      "cf-connecting-ip": "198.51.100.7",
      "x-forwarded-for": "198.51.100.7, 172.18.0.1",
    });
    const out = buildProxyHeaders(headers, { trustCloudflare: true, proxySharedSecret: null });
    expect(out.get("x-forwarded-for")).toBe("198.51.100.7");
    expect(out.get("cf-connecting-ip")).toBe("198.51.100.7");
  });

  test("rejects malformed/injected IP values", () => {
    const headers = new Headers({
      "x-forwarded-for": "not-an-ip, 127.0.0.1; evil=1",
      "cf-connecting-ip": "999.999.999.999",
    });
    expect(parseClientIp(headers, { trustCloudflare: true })).toBeNull();
  });
});

describe("buildProxyHeaders (#71)", () => {
  test("replaces spoofed X-Forwarded-For with the single authoritative client IP and strips Forwarded", () => {
    const incoming = new Headers({
      "x-forwarded-for": "1.2.3.4, 203.0.113.42",
      "cf-connecting-ip": "9.9.9.9",
      forwarded: "for=1.2.3.4",
      accept: "application/json",
    });

    const out = buildProxyHeaders(incoming, { trustCloudflare: false, proxySharedSecret: null });

    expect(out.get("x-forwarded-for")).toBe("203.0.113.42");
    expect(out.get("x-real-ip")).toBe("203.0.113.42");
    expect(out.get("cf-connecting-ip")).toBeNull();
    expect(out.get("forwarded")).toBeNull();
    expect(out.get("accept")).toBe("application/json");
  });

  test("attaches x-protechrise-proxy-secret when configured and strips any caller-supplied value when unset", () => {
    const incoming = new Headers({
      "x-forwarded-for": "203.0.113.42",
      "x-protechrise-proxy-secret": "attacker-guess",
    });

    const withoutSecret = buildProxyHeaders(incoming, { trustCloudflare: false, proxySharedSecret: null });
    expect(withoutSecret.get("x-protechrise-proxy-secret")).toBeNull();

    const withSecret = buildProxyHeaders(incoming, { trustCloudflare: false, proxySharedSecret: "real-secret" });
    expect(withSecret.get("x-protechrise-proxy-secret")).toBe("real-secret");
  });
});

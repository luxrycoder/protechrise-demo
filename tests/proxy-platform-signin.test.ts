import { afterEach, describe, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

const ORIGIN = "https://platform.protechrise.com";

async function loadProxy(env: Record<string, string>) {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv("API_ORIGIN", "http://legacy.test");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return (await import("@/proxy")).proxy;
}

const get = (path: string, headers: Record<string, string> = {}) => new NextRequest(`http://localhost:3100${path}`, { headers });

afterEach(() => vi.unstubAllEnvs());

describe("proxy: platform sign-in redirect (W-03)", () => {
  test("with the origin set, /status and /portal redirect (307) to the platform sign-in and carry no query", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production" });
    for (const path of ["/status", "/portal", "/status?next=%2Fportal", "/portal?token=secret"]) {
      const response = proxy(get(path));
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`${ORIGIN}/sign-in`);
    }
  });

  test("the redirect is never cached, so switching the flag off takes effect at once", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production" });
    expect(proxy(get("/status")).headers.get("cache-control")).toBe("no-store");
  });

  test("/status/verify is still served by the legacy proxy (in-flight emailed links keep working)", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production" });
    const response = proxy(get("/status/verify?token=abc"));
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toContain("legacy.test");
  });

  test("with the origin unset nothing redirects: the old pages are served as before", async () => {
    const proxy = await loadProxy({ NODE_ENV: "production" });
    for (const path of ["/status", "/portal"]) {
      const response = proxy(get(path));
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    }
  });

  test("other pages and the API proxy are untouched", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production" });
    expect(proxy(get("/apply")).headers.get("location")).toBeNull();
    expect(proxy(get("/api/portal/home")).headers.get("x-middleware-rewrite")).toBe("http://legacy.test/api/portal/home");
  });

  test("the dev basic-auth gate still comes first: no credentials, no redirect", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production", DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p" });
    const response = proxy(get("/status"));
    expect(response.status).toBe(401);
    expect(response.headers.get("location")).toBeNull();
  });

  test("a non-production redirect keeps the noindex header", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: ORIGIN, NODE_ENV: "production", DEV_NOINDEX: "true" });
    expect(proxy(get("/portal")).headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});

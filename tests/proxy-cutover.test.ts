import { afterEach, describe, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";
import { parseEnv } from "@/lib/env";

const PLATFORM = "https://my.protechrise.com";

async function loadProxy(env: Record<string, string>) {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv("API_ORIGIN", "http://legacy.test");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return (await import("@/proxy")).proxy;
}

const get = (p: string) => new NextRequest(`http://localhost:3100${p}`);

afterEach(() => vi.unstubAllEnvs());

describe("CUTOVER_REDIRECTS flag", () => {
  test("is off unless exactly true", () => {
    expect(parseEnv({ API_ORIGIN: "http://x.test" }).cutoverRedirects).toBe(false);
    expect(parseEnv({ API_ORIGIN: "http://x.test", CUTOVER_REDIRECTS: "1" }).cutoverRedirects).toBe(false);
    expect(parseEnv({ API_ORIGIN: "http://x.test", CUTOVER_REDIRECTS: "true" }).cutoverRedirects).toBe(true);
  });
});

describe("proxy: switchover redirects (#75)", () => {
  test("off by default: legacy-only paths are not redirected", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: PLATFORM, NODE_ENV: "production" });
    for (const p of ["/login", "/tracks.html", "/sponsor"]) expect(proxy(get(p)).headers.get("location"), p).toBeNull();
  });

  test("on: same-host aliases get an uncached, temporary, relative redirect with the query kept", async () => {
    const proxy = await loadProxy({ CUTOVER_REDIRECTS: "true", NODE_ENV: "production" });
    const cases: [string, string][] = [["/tracks.html?utm_source=ad", "/tracks?utm_source=ad"], ["/claim/confirmed.html?ref=r1", "/claim/confirmed?ref=r1"], ["/favicon.svg", "/icon.png"]];
    for (const [from, to] of cases) {
      const response = proxy(get(from));
      expect(response.status, from).toBe(307);
      expect(response.headers.get("location"), from).toBe(`http://localhost:3100${to}`);
      expect(response.headers.get("cache-control"), from).toBe("no-store");
    }
  });

  test("on: platform paths get an uncached temporary redirect", async () => {
    const proxy = await loadProxy({ CUTOVER_REDIRECTS: "true", PLATFORM_SIGNIN_ORIGIN: PLATFORM, NODE_ENV: "production" });
    const response = proxy(get("/dashboard/finance?x=1"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${PLATFORM}/admin`);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  test("on: proxied legacy routes and pages served here are untouched", async () => {
    const proxy = await loadProxy({ CUTOVER_REDIRECTS: "true", PLATFORM_SIGNIN_ORIGIN: PLATFORM, NODE_ENV: "production" });
    expect(proxy(get("/claim?token=abc")).headers.get("x-middleware-rewrite")).toBe("http://legacy.test/claim?token=abc");
    expect(proxy(get("/r/ada-promo")).headers.get("x-middleware-rewrite")).toBe("http://legacy.test/r/ada-promo");
    expect(proxy(get("/faq")).status).toBe(200);
  });

  test("always on: /application, /application.html and /scholarship are 307, uncached, query kept (#229)", async () => {
    const proxy = await loadProxy({ NODE_ENV: "production" });
    for (const [from, to] of [["/application?ref=x", "/apply?ref=x"], ["/application.html", "/apply"], ["/scholarship", "/apply"]] as const) {
      const response = proxy(get(from));
      expect(response.status, from).toBe(307);
      expect(response.headers.get("location"), from).toBe(`http://localhost:3100${to}`);
      expect(response.headers.get("cache-control"), from).toBe("no-store");
    }
  });

  test("the dev basic-auth gate still comes first", async () => {
    const proxy = await loadProxy({ CUTOVER_REDIRECTS: "true", DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p" });
    expect(proxy(get("/tracks.html")).status).toBe(401);
  });
});

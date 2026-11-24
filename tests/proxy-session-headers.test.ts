import { afterEach, describe, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

// #72: the session cookies, the cross-site guard and the same-origin proxy. See docs/SESSION_COOKIES_AND_CSRF.md.
//
// waitlist-api refuses cross-site mutations by reading the browser's own `Sec-Fetch-Site` (or, on older browsers, `Origin`),
// and treats a request with NEITHER header as "not a browser" and lets it through. So if this proxy ever dropped both,
// every guarded route would fail open. These tests pin what the proxy must pass on, and what it must never invent.

async function loadProxy(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv("API_ORIGIN", "http://legacy.test");
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  return (await import("@/proxy")).proxy;
}

const request = (method: string, path: string, headers: Record<string, string> = {}) =>
  new NextRequest(`http://localhost:3100${path}`, { method, headers });

/** What the backend will receive for a header: Next encodes the rewritten request's headers as x-middleware-request-*. */
const upstream = (response: Response, name: string) => response.headers.get(`x-middleware-request-${name}`);

afterEach(() => vi.unstubAllEnvs());

const BROWSER_HEADERS = {
  cookie: "admin_session=signed.token; ref_attribution=CODE",
  origin: "https://dev.protechrise.com",
  "sec-fetch-site": "same-origin",
  "content-type": "application/json",
  "content-length": "2",
};

describe("proxy: the headers the API's cross-site guard reads reach it unchanged (#72)", () => {
  test.each(["/api/admin/applications", "/api/status/switch", "/status/verify"])("POST %s keeps cookie, origin, sec-fetch-site and the body headers", async (path) => {
    const proxy = await loadProxy();
    const response = proxy(request("POST", path, BROWSER_HEADERS));
    expect(response.headers.get("x-middleware-rewrite")).toContain("legacy.test");
    for (const [name, value] of Object.entries(BROWSER_HEADERS)) expect(upstream(response, name), name).toBe(value);
  });

  test.each(["same-site", "cross-site"])("a %s request is not made to look same-origin", async (site) => {
    const proxy = await loadProxy();
    const response = proxy(request("POST", "/api/admin/applications", { ...BROWSER_HEADERS, "sec-fetch-site": site, origin: "https://community.protechrise.com" }));
    expect(upstream(response, "sec-fetch-site")).toBe(site);
    expect(upstream(response, "origin")).toBe("https://community.protechrise.com");
  });

  test("the proxy never invents sec-fetch-site or origin, so a non-browser request is still recognisable as one", async () => {
    const proxy = await loadProxy();
    const response = proxy(request("POST", "/api/admin/applications", { "content-type": "application/json" }));
    expect(upstream(response, "sec-fetch-site")).toBeNull();
    expect(upstream(response, "origin")).toBeNull();
  });
});

describe("proxy: it never sets a cookie of its own (#72)", () => {
  test("rewrites, redirects, the dev-gate refusal and pages all leave Set-Cookie to the backend", async () => {
    const proxy = await loadProxy({ PLATFORM_SIGNIN_ORIGIN: "https://platform.protechrise.com", NODE_ENV: "production" });
    for (const path of ["/api/tracks", "/status/verify", "/status", "/faq"]) expect(proxy(request("GET", path)).headers.get("set-cookie"), path).toBeNull();

    const gated = await loadProxy({ DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p" });
    const denied = gated(request("GET", "/api/tracks"));
    expect(denied.status).toBe(401);
    expect(denied.headers.get("set-cookie")).toBeNull();
  });
});

describe("proxy: the dev-gate credential stays at the gate (#72)", () => {
  const credentials = `Basic ${btoa("u:p")}`;

  test("with the gate on, the Authorization header is not forwarded to the backend", async () => {
    const proxy = await loadProxy({ DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p" });
    const response = proxy(request("GET", "/api/tracks", { authorization: credentials, cookie: "admin_session=x" }));
    expect(response.status).toBe(200);
    expect(upstream(response, "authorization")).toBeNull();
    expect(upstream(response, "cookie")).toBe("admin_session=x");
  });

  test("it is not forwarded to the platform backend either", async () => {
    const proxy = await loadProxy({
      DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p",
      PLATFORM_API_ORIGIN: "http://platform.test", PLATFORM_API_ROUTES: "/api/tracks",
    });
    const response = proxy(request("GET", "/api/tracks", { authorization: credentials }));
    expect(response.headers.get("x-middleware-rewrite")).toContain("platform.test");
    expect(upstream(response, "authorization")).toBeNull();
  });

  test("with no gate, nothing here consumed it, so it is left alone", async () => {
    const proxy = await loadProxy();
    const response = proxy(request("GET", "/api/tracks", { authorization: "Bearer abc" }));
    expect(upstream(response, "authorization")).toBe("Bearer abc");
  });
});

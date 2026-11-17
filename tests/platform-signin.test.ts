import { describe, expect, test } from "vitest";
import { parseEnv } from "@/lib/env";
import { platformSignInRedirect } from "@/lib/platform-signin";

const ORIGIN = "https://platform.protechrise.com";

describe("platformSignInRedirect (W-03)", () => {
  test("sends /status and /portal to the platform sign-in page", () => {
    expect(platformSignInRedirect("/status", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
    expect(platformSignInRedirect("/portal", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
  });

  test("covers a trailing slash and sub-paths of those two routes", () => {
    expect(platformSignInRedirect("/status/", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
    expect(platformSignInRedirect("/portal/tasks/abc", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
  });

  test("does not touch any other route, including look-alikes", () => {
    for (const path of ["/", "/apply", "/tracks/data", "/statuses", "/portalx", "/status-page", "/api/portal/home", "/api/status/me", "/claim/start"]) {
      expect(platformSignInRedirect(path, ORIGIN)).toBeNull();
    }
  });

  test("leaves /status/verify alone: emailed magic links still reach the legacy API (retire it with the legacy API)", () => {
    expect(platformSignInRedirect("/status/verify", ORIGIN)).toBeNull();
    expect(platformSignInRedirect("/status/verify/", ORIGIN)).toBeNull();
    expect(platformSignInRedirect("/status/verifyx", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
  });

  test("matches the decoded path, so an encoded spelling cannot reach the old page", () => {
    for (const path of ["/%73tatus", "/portal%2Fx", "/%70ortal/tasks", "/status%2fabc"]) {
      expect(platformSignInRedirect(path, ORIGIN)).toBe(`${ORIGIN}/sign-in`);
    }
    expect(platformSignInRedirect("/%73tatus%2Fverify", ORIGIN)).toBeNull();
  });

  test("a path that cannot be decoded is matched as written, never thrown on", () => {
    expect(platformSignInRedirect("/status/%E0%A4%A", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
    expect(platformSignInRedirect("/apply/%E0%A4%A", ORIGIN)).toBeNull();
  });

  test("is off when no platform origin is configured", () => {
    expect(platformSignInRedirect("/status", null)).toBeNull();
    expect(platformSignInRedirect("/portal", null)).toBeNull();
  });

  test("the destination is fixed: nothing from the request (path, query, next) can reach it", () => {
    expect(platformSignInRedirect("/portal/https://evil.test", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
    expect(platformSignInRedirect("/status//evil.test", ORIGIN)).toBe(`${ORIGIN}/sign-in`);
  });
});

describe("PLATFORM_SIGNIN_ORIGIN in parseEnv", () => {
  const base = { API_ORIGIN: "http://x.test" };

  test("defaults to off (null): every route stays where it is", () => {
    expect(parseEnv(base).platformSignInOrigin).toBeNull();
  });

  test("reads a valid https origin, normalised", () => {
    expect(parseEnv({ ...base, PLATFORM_SIGNIN_ORIGIN: `${ORIGIN}/`, NODE_ENV: "production" }).platformSignInOrigin).toBe(ORIGIN);
  });

  test("an invalid value fails closed to off instead of redirecting somewhere wrong", () => {
    for (const bad of ["", "platform.protechrise.com", "javascript:alert(1)", `${ORIGIN}/sign-in`, `${ORIGIN}?x=1`, "https://user:pw@platform.test", "http://platform.test"]) {
      expect(parseEnv({ ...base, PLATFORM_SIGNIN_ORIGIN: bad, NODE_ENV: "production" }).platformSignInOrigin).toBeNull();
    }
  });

  test("plain http on this machine is accepted outside production only", () => {
    expect(parseEnv({ ...base, PLATFORM_SIGNIN_ORIGIN: "http://localhost:3000", NODE_ENV: "development" }).platformSignInOrigin).toBe("http://localhost:3000");
    expect(parseEnv({ ...base, PLATFORM_SIGNIN_ORIGIN: "http://localhost:3000", NODE_ENV: "production" }).platformSignInOrigin).toBeNull();
  });
});

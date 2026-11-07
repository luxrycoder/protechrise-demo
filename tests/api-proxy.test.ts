import { describe, expect, test } from "vitest";
import { proxyTarget } from "@/lib/api-proxy";

const ORIGIN = "https://dev-api.example.test";

describe("proxyTarget", () => {
  test("maps /api paths to the API origin and preserves the query string", () => {
    expect(proxyTarget(ORIGIN, "/api/tracks", "")).toBe("https://dev-api.example.test/api/tracks");
    expect(proxyTarget(ORIGIN, "/api/applications/check-email", "?email=a%40b.test")).toBe(
      "https://dev-api.example.test/api/applications/check-email?email=a%40b.test",
    );
  });

  test("never proxies the front-end's own health route", () => {
    expect(proxyTarget(ORIGIN, "/api/health", "")).toBeNull();
  });

  test("ignores non-api paths", () => {
    expect(proxyTarget(ORIGIN, "/", "")).toBeNull();
    expect(proxyTarget(ORIGIN, "/apiary", "")).toBeNull();
    expect(proxyTarget(ORIGIN, "/faq", "?x=1")).toBeNull();
  });

  test("does not let a crafted path escape to another host", () => {
    expect(proxyTarget(ORIGIN, "/api//evil.test/x", "")).toBe(
      "https://dev-api.example.test/api//evil.test/x",
    );
    expect(proxyTarget(ORIGIN, "/api/../admin", "")).toBe("https://dev-api.example.test/api/../admin");
  });
});

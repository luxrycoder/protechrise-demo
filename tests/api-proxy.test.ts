import { describe, expect, test } from "vitest";
import { proxyTarget, type ApiSeamConfig } from "@/lib/api-proxy";

const LEGACY = "https://dev-api.example.test";
const PLATFORM = "https://platform.example.test";

function config(overrides: Partial<ApiSeamConfig> = {}): ApiSeamConfig {
  return {
    legacyOrigin: LEGACY,
    platformOrigin: null,
    platformRoutes: [],
    forceLegacy: false,
    ...overrides,
  };
}

describe("proxyTarget", () => {
  test("maps /api paths to the legacy origin by default and preserves the query string", () => {
    expect(proxyTarget(config(), "/api/tracks", "")).toBe("https://dev-api.example.test/api/tracks");
    expect(proxyTarget(config(), "/api/applications/check-email", "?email=a%40b.test")).toBe(
      "https://dev-api.example.test/api/applications/check-email?email=a%40b.test",
    );
  });

  test("never proxies the front-end's own health route", () => {
    expect(proxyTarget(config(), "/api/health", "")).toBeNull();
  });

  test("ignores non-api paths", () => {
    expect(proxyTarget(config(), "/", "")).toBeNull();
    expect(proxyTarget(config(), "/apiary", "")).toBeNull();
    expect(proxyTarget(config(), "/faq", "?x=1")).toBeNull();
  });

  test("does not let a crafted path escape to another host", () => {
    expect(proxyTarget(config(), "/api//evil.test/x", "")).toBe(
      "https://dev-api.example.test/api//evil.test/x",
    );
    expect(proxyTarget(config(), "/api/../admin", "")).toBe("https://dev-api.example.test/api/../admin");
  });

  describe("legacy server-side routes outside /api", () => {
    test("forwards them with their token query strings untouched", () => {
      expect(proxyTarget(config(), "/status/verify", "?token=abc.def")).toBe(
        "https://dev-api.example.test/status/verify?token=abc.def",
      );
      expect(proxyTarget(config(), "/claim", "?token=t%2B1")).toBe("https://dev-api.example.test/claim?token=t%2B1");
      expect(proxyTarget(config(), "/r/ada-promo", "")).toBe("https://dev-api.example.test/r/ada-promo");
      expect(proxyTarget(config(), "/referrer/verify", "?token=x")).toBe("https://dev-api.example.test/referrer/verify?token=x");
    });

    test("leaves pages the new front-end owns, and anything off the allow-list, alone", () => {
      for (const p of ["/status", "/claim/start", "/claim/confirmed", "/apply", "/referrer", "/r/", "/r/a/b", "/discourse/sso"]) {
        expect(proxyTarget(config(), p, "?x=1"), p).toBeNull();
      }
    });
  });

  describe("per-route backend selection (W-01)", () => {
    test("a route listed in platformRoutes goes to the platform origin", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/api/tracks"] });
      expect(proxyTarget(cfg, "/api/tracks", "")).toBe("https://platform.example.test/api/tracks");
    });

    test("a route not listed stays on legacy even when the platform is configured", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/api/tracks"] });
      expect(proxyTarget(cfg, "/api/public-fee", "")).toBe("https://dev-api.example.test/api/public-fee");
    });

    test("matches by prefix, so a more specific sibling route is unaffected", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/api/applications/status"] });
      expect(proxyTarget(cfg, "/api/applications/status", "")).toBe(
        "https://platform.example.test/api/applications/status",
      );
      expect(proxyTarget(cfg, "/api/applications/create", "")).toBe(
        "https://dev-api.example.test/api/applications/create",
      );
    });

    test("a listed route still falls back to legacy when no platform origin is configured", () => {
      const cfg = config({ platformOrigin: null, platformRoutes: ["/api/tracks"] });
      expect(proxyTarget(cfg, "/api/tracks", "")).toBe("https://dev-api.example.test/api/tracks");
    });

    test("legacy server-side routes (outside /api) can also be migrated by prefix", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/claim"] });
      expect(proxyTarget(cfg, "/claim", "?token=t")).toBe("https://platform.example.test/claim?token=t");
    });
  });

  describe("kill switch (W-01)", () => {
    test("forceLegacy sends every route to legacy, even one listed for the platform", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/api/tracks"], forceLegacy: true });
      expect(proxyTarget(cfg, "/api/tracks", "")).toBe("https://dev-api.example.test/api/tracks");
    });

    test("forceLegacy does not resurrect routes that are otherwise not proxied at all", () => {
      const cfg = config({ platformOrigin: PLATFORM, platformRoutes: ["/api/tracks"], forceLegacy: true });
      expect(proxyTarget(cfg, "/api/health", "")).toBeNull();
      expect(proxyTarget(cfg, "/faq", "")).toBeNull();
    });
  });
});

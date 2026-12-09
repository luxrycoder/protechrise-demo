import { describe, expect, test } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  test("applies safe defaults: noindex on, no basic auth", () => {
    const env = parseEnv({ API_ORIGIN: "http://localhost:3000" });
    expect(env.noindex).toBe(true);
    expect(env.basicAuth).toBeNull();
    expect(env.apiSeam.legacyOrigin).toBe("http://localhost:3000");
  });

  test("only turns noindex off when explicitly set to false", () => {
    expect(parseEnv({ API_ORIGIN: "http://x.test", DEV_NOINDEX: "false" }).noindex).toBe(false);
    expect(parseEnv({ API_ORIGIN: "http://x.test", DEV_NOINDEX: "nope" }).noindex).toBe(true);
  });

  test("builds basic auth only when both user and password are set", () => {
    expect(
      parseEnv({ API_ORIGIN: "http://x.test", DEV_BASIC_AUTH_USER: "u", DEV_BASIC_AUTH_PASS: "p" })
        .basicAuth,
    ).toEqual({ user: "u", pass: "p" });
    expect(parseEnv({ API_ORIGIN: "http://x.test", DEV_BASIC_AUTH_USER: "u" }).basicAuth).toBeNull();
  });

  test("enforces the CSP unless CSP_REPORT_ONLY is exactly true", () => {
    expect(parseEnv({ API_ORIGIN: "http://x.test" }).cspReportOnly).toBe(false);
    expect(parseEnv({ API_ORIGIN: "http://x.test", CSP_REPORT_ONLY: "true" }).cspReportOnly).toBe(true);
    expect(parseEnv({ API_ORIGIN: "http://x.test", CSP_REPORT_ONLY: "yes" }).cspReportOnly).toBe(false);
  });

  test("strips a trailing slash from the API origin", () => {
    expect(parseEnv({ API_ORIGIN: "https://api.test/" }).apiSeam.legacyOrigin).toBe("https://api.test");
  });

  test("throws a clear error when API_ORIGIN is missing or not a URL", () => {
    expect(() => parseEnv({})).toThrow(/API_ORIGIN is required/);
    expect(() => parseEnv({ API_ORIGIN: "not a url" })).toThrow(/API_ORIGIN must be an absolute URL/);
  });

  describe("API seam (W-01)", () => {
    test("defaults to no platform: null origin, no routes, kill switch off", () => {
      const seam = parseEnv({ API_ORIGIN: "http://x.test" }).apiSeam;
      expect(seam.platformOrigin).toBeNull();
      expect(seam.platformRoutes).toEqual([]);
      expect(seam.forceLegacy).toBe(false);
    });

    test("strips a trailing slash from the platform origin", () => {
      const seam = parseEnv({ API_ORIGIN: "http://x.test", PLATFORM_API_ORIGIN: "https://platform.test/" }).apiSeam;
      expect(seam.platformOrigin).toBe("https://platform.test");
    });

    test("parses a comma-separated route list, trimming blanks", () => {
      const seam = parseEnv({
        API_ORIGIN: "http://x.test",
        PLATFORM_API_ROUTES: " /api/tracks , /api/public-fee,, ",
      }).apiSeam;
      expect(seam.platformRoutes).toEqual(["/api/tracks", "/api/public-fee"]);
    });

    test("rejects a malformed platform origin", () => {
      expect(() => parseEnv({ API_ORIGIN: "http://x.test", PLATFORM_API_ORIGIN: "not a url" })).toThrow(
        /PLATFORM_API_ORIGIN must be an absolute URL/,
      );
    });

    test("the kill switch is on for any value except the literal string false", () => {
      expect(parseEnv({ API_ORIGIN: "http://x.test", FORCE_LEGACY_API: "true" }).apiSeam.forceLegacy).toBe(true);
      expect(parseEnv({ API_ORIGIN: "http://x.test", FORCE_LEGACY_API: "1" }).apiSeam.forceLegacy).toBe(true);
      expect(parseEnv({ API_ORIGIN: "http://x.test", FORCE_LEGACY_API: "false" }).apiSeam.forceLegacy).toBe(false);
      expect(parseEnv({ API_ORIGIN: "http://x.test" }).apiSeam.forceLegacy).toBe(false);
    });
  });
});

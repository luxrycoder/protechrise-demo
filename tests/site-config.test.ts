import { describe, expect, test } from "vitest";
import { absoluteUrl, parseSiteConfig } from "@/lib/site-config";

describe("parseSiteConfig", () => {
  test("defaults to a non-production build: noindex, dev labels, localhost URL", () => {
    expect(parseSiteConfig({})).toEqual({
      siteUrl: "http://localhost:3100",
      siteName: "ProTech Rise Academy",
      noindex: true,
      isDevBuild: true,
    });
  });

  test("uses SITE_URL and strips trailing slashes", () => {
    expect(parseSiteConfig({ SITE_URL: "https://dev.example.test///" }).siteUrl).toBe("https://dev.example.test");
  });

  test("production (DEV_NOINDEX=false) drops the noindex flag and the dev labels", () => {
    const prod = parseSiteConfig({ DEV_NOINDEX: "false", SITE_URL: "https://protechrise.com" });
    expect(prod).toMatchObject({ noindex: false, isDevBuild: false, siteUrl: "https://protechrise.com" });
  });

  test("production refuses to start without SITE_URL, so canonicals never point at localhost", () => {
    expect(() => parseSiteConfig({ DEV_NOINDEX: "false" })).toThrow(/SITE_URL is required/);
  });

  test("production requires https", () => {
    expect(() => parseSiteConfig({ DEV_NOINDEX: "false", SITE_URL: "http://protechrise.com" })).toThrow(/https/);
  });

  test("rejects a malformed SITE_URL in any mode", () => {
    expect(() => parseSiteConfig({ SITE_URL: "not a url" })).toThrow(/SITE_URL must be an absolute URL/);
  });

  test("only an explicit DEV_NOINDEX=false turns noindex off", () => {
    expect(parseSiteConfig({ DEV_NOINDEX: "nope" }).noindex).toBe(true);
    expect(parseSiteConfig({ DEV_NOINDEX: "true" }).noindex).toBe(true);
  });
});

describe("absoluteUrl", () => {
  test("joins the site URL and a path", () => {
    expect(absoluteUrl("https://x.test", "/faq")).toBe("https://x.test/faq");
    expect(absoluteUrl("https://x.test", "faq")).toBe("https://x.test/faq");
    expect(absoluteUrl("https://x.test", "/")).toBe("https://x.test/");
  });
});

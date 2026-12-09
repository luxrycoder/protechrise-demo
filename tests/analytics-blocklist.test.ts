// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";
import nextConfig from "../next.config";
import {
  ANALYTICS_BLOCKED_PATHS,
  isAnalyticsBlockedPath,
  isAnalyticsBlockedReferrer,
  isAnalyticsBlockedUrl,
} from "@/lib/analytics-blocklist";
import { loadConsentAnalytics } from "@/lib/consent";

const ORIGIN = "https://protechrise.com";
const CONFIG = { gaMeasurementId: "G-TEST12345", metaPixelIds: ["1111111111"] };
const setReferrer = (value: string) => Object.defineProperty(document, "referrer", { configurable: true, value });
const scripts = () => document.head.querySelectorAll("script").length;

afterEach(() => {
  setReferrer("");
  window.history.replaceState({}, "", "/");
  document.head.innerHTML = "";
  for (const key of ["gtag", "dataLayer", "fbq", "_fbq"]) delete (window as unknown as Record<string, unknown>)[key];
});

describe("analytics blocklist (#21)", () => {
  test.each(["/claim", "/claim/start", "/claim/confirmed", "/newsletter-unsubscribe", "/status", "/portal", "/referrer"])("blocks %s", (path) => {
    expect(isAnalyticsBlockedPath(path)).toBe(true);
  });

  test.each(["/", "/apply", "/tracks", "/claims", "/status-page", "/joinery", "/unsubscribed"])("allows %s", (path) => {
    expect(isAnalyticsBlockedPath(path)).toBe(false);
  });

  test("treats ref as a payment reference on /claim/confirmed but not as one on /apply", () => {
    expect(isAnalyticsBlockedUrl(`${ORIGIN}/claim/confirmed?ref=PAY1`)).toBe(true);
    expect(isAnalyticsBlockedUrl(`${ORIGIN}/apply?ref=friend`)).toBe(false);
  });

  test("blocks a token on any page, and an address that cannot be parsed", () => {
    expect(isAnalyticsBlockedUrl(`${ORIGIN}/faq?TOKEN=abc`)).toBe(true);
    expect(isAnalyticsBlockedUrl("not a url")).toBe(true);
  });

  test("blocks only same-origin referrers that are blocked pages", () => {
    expect(isAnalyticsBlockedReferrer(`${ORIGIN}/newsletter-unsubscribe?token=s`, ORIGIN)).toBe(true);
    expect(isAnalyticsBlockedReferrer(`${ORIGIN}/tracks`, ORIGIN)).toBe(false);
    expect(isAnalyticsBlockedReferrer("https://google.com/search?token=x", ORIGIN)).toBe(false);
    expect(isAnalyticsBlockedReferrer("", ORIGIN)).toBe(false);
  });
});

describe("loadConsentAnalytics on blocked pages (#21)", () => {
  test("loads nothing on /claim/confirmed?ref=", () => {
    window.history.replaceState({}, "", "/claim/confirmed?ref=PAY1");
    loadConsentAnalytics(CONFIG);
    expect(scripts()).toBe(0);
  });

  test("loads nothing when the referrer is a token page of this site", () => {
    setReferrer(`${window.location.origin}/newsletter-unsubscribe?token=s`);
    loadConsentAnalytics(CONFIG);
    expect(scripts()).toBe(0);
  });

  test("still loads on a public page reached from a search engine", () => {
    setReferrer("https://google.com/");
    loadConsentAnalytics(CONFIG);
    expect(scripts()).toBe(2);
  });
});

test("every blocked path sends strict-origin, after the site-wide policy so it wins", async () => {
  const rules = await nextConfig.headers!();
  expect(rules[0]!.source).toBe("/:path*");
  for (const path of ANALYTICS_BLOCKED_PATHS) {
    const index = rules.findIndex((rule) => rule.source === `${path}/:rest*`);
    expect(index).toBeGreaterThan(0);
    expect(rules[index]!.headers).toEqual([{ key: "Referrer-Policy", value: "strict-origin" }]);
  }
});

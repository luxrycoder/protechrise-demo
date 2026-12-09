// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import {
  CONSENT_STORAGE_KEY,
  loadConsentAnalytics,
  readConsent,
  revokeConsentAnalytics,
  writeConsent,
} from "@/lib/consent";

afterEach(() => {
  localStorage.clear();
  document.head.innerHTML = "";
  delete (window as { gtag?: unknown }).gtag;
  delete (window as { dataLayer?: unknown }).dataLayer;
  delete (window as { fbq?: unknown }).fbq;
  delete (window as { _fbq?: unknown })._fbq;
  vi.restoreAllMocks();
});

describe("consent storage (#21)", () => {
  test("returns null when no choice is recorded", () => {
    expect(readConsent()).toBeNull();
  });

  test("stores and reads structured consent with policy version", () => {
    writeConsent("accepted", "August 23, 2026");
    const saved = readConsent();
    expect(saved?.status).toBe("accepted");
    expect(saved?.policyVersion).toBe("August 23, 2026");
    expect(saved?.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  test("reads legacy plain-string values ('accepted' and 'declined')", () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");
    expect(readConsent()).toEqual({ status: "accepted", policyVersion: null, updatedAt: null });

    localStorage.setItem(CONSENT_STORAGE_KEY, "declined");
    expect(readConsent()).toEqual({ status: "declined", policyVersion: null, updatedAt: null });
  });

  test("degrades gracefully when storage throws or contains corrupt data", () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "{not-valid-json");
    expect(readConsent()).toBeNull();

    const brokenStorage = {
      getItem: () => { throw new Error("SecurityError"); },
      setItem: () => { throw new Error("QuotaExceededError"); },
    };
    expect(readConsent(brokenStorage)).toBeNull();
    expect(() => writeConsent("declined", "August 23, 2026", brokenStorage)).not.toThrow();
  });
});

describe("loadConsentAnalytics (#21)", () => {
  test("injects GA4 and Meta Pixel scripts once and skips placeholders", () => {
    loadConsentAnalytics({
      gaMeasurementId: "G-TEST12345",
      metaPixelIds: ["1111111111", "XXXX-PLACEHOLDER", "2222222222"],
    });

    const scripts = Array.from(document.head.querySelectorAll("script")).map((s) => s.src);
    expect(scripts).toContain("https://www.googletagmanager.com/gtag/js?id=G-TEST12345");
    expect(scripts).toContain("https://connect.facebook.net/en_US/fbevents.js");
    expect(typeof (window as { gtag?: unknown }).gtag).toBe("function");
    expect(typeof (window as { fbq?: unknown }).fbq).toBe("function");

    // Calling again is idempotent (no duplicate scripts)
    loadConsentAnalytics({
      gaMeasurementId: "G-TEST12345",
      metaPixelIds: ["1111111111", "2222222222"],
    });
    expect(document.head.querySelectorAll("script")).toHaveLength(2);
  });

  test("loads nothing when IDs are empty or placeholders", () => {
    loadConsentAnalytics({ gaMeasurementId: "", metaPixelIds: ["XXXX"] });
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
  });

  test("pushes real Arguments objects to dataLayer so gtag/js processes commands", () => {
    loadConsentAnalytics({ gaMeasurementId: "G-TEST12345", metaPixelIds: [] });
    const dataLayer = (window as { dataLayer?: unknown[] }).dataLayer ?? [];
    expect(dataLayer.length).toBeGreaterThanOrEqual(2);
    expect(Object.prototype.toString.call(dataLayer[0])).toBe("[object Arguments]");
    expect(Array.isArray(dataLayer[0])).toBe(false);
  });

  test("refuses to load analytics on token-bearing URLs so Meta Pixel cannot read tokens", () => {
    window.history.replaceState({}, "", "/newsletter-unsubscribe?token=secret_tok");
    try {
      loadConsentAnalytics({ gaMeasurementId: "G-TEST12345", metaPixelIds: ["1111111111"] });
      expect(document.head.querySelectorAll("script")).toHaveLength(0);
    } finally {
      window.history.replaceState({}, "", "/");
    }
  });

  test("revokeConsentAnalytics clears analytics cookies, disables GA, and removes scripts", () => {
    loadConsentAnalytics({ gaMeasurementId: "G-TEST12345", metaPixelIds: ["1111111111"] });
    document.cookie = "_ga=GA1.2.12345; path=/";
    document.cookie = "_ga_HV9LVQ0FXV=GS1.1.999; path=/";
    document.cookie = "_fbp=fb.1.12345; path=/";
    document.cookie = "unrelated_cookie=keep; path=/";

    revokeConsentAnalytics({ gaMeasurementId: "G-TEST12345", metaPixelIds: ["1111111111"] });

    expect((window as unknown as Record<string, unknown>)["ga-disable-G-TEST12345"]).toBe(true);
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
    expect(document.cookie).not.toContain("_ga=");
    expect(document.cookie).not.toContain("_ga_HV9LVQ0FXV=");
    expect(document.cookie).not.toContain("_fbp=");
    expect(document.cookie).toContain("unrelated_cookie=keep");
  });
});

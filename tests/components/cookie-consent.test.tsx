// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { CookieConsent } from "@/components/cookie-consent";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import { CONSENT_STORAGE_KEY, readConsent } from "@/lib/consent";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({
  default: ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

const ANALYTICS_CONFIG = {
  gaMeasurementId: "G-TEST12345",
  metaPixelIds: ["1234567890"],
  policyVersion: "August 23, 2026",
};

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = "";
  document.body.style.paddingBottom = "";
  delete (window as { gtag?: unknown }).gtag;
  delete (window as { dataLayer?: unknown }).dataLayer;
  delete (window as { fbq?: unknown }).fbq;
  delete (window as { _fbq?: unknown })._fbq;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("CookieConsent banner (#21)", () => {
  test("shows banner on first visit and loads zero analytics scripts before Accept", () => {
    render(<CookieConsent {...ANALYTICS_CONFIG} />);

    expect(screen.getByRole("region", { name: /cookie consent/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /privacy policy/i }).getAttribute("href")).toBe("/privacy");
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
    expect((window as { gtag?: unknown }).gtag).toBeUndefined();
    expect((window as { fbq?: unknown }).fbq).toBeUndefined();
  });

  test("Decline dismisses the banner, stores declined choice, and loads no analytics", async () => {
    const user = userEvent.setup();
    render(<CookieConsent {...ANALYTICS_CONFIG} />);

    await user.click(screen.getByRole("button", { name: /decline/i }));

    expect(screen.queryByRole("region", { name: /cookie consent/i })).toBeNull();
    expect(readConsent()?.status).toBe("declined");
    expect(readConsent()?.policyVersion).toBe("August 23, 2026");
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
  });

  test("Accept dismisses the banner, stores accepted choice, and loads GA4 and Meta Pixel", async () => {
    const user = userEvent.setup();
    render(<CookieConsent {...ANALYTICS_CONFIG} />);

    await user.click(screen.getByRole("button", { name: /accept/i }));

    expect(screen.queryByRole("region", { name: /cookie consent/i })).toBeNull();
    expect(readConsent()?.status).toBe("accepted");
    const srcs = Array.from(document.head.querySelectorAll("script")).map((s) => s.src);
    expect(srcs).toContain("https://www.googletagmanager.com/gtag/js?id=G-TEST12345");
    expect(srcs).toContain("https://connect.facebook.net/en_US/fbevents.js");
  });

  test("respects a previously declined choice silently without showing the banner or loading analytics", () => {
    localStorage.setItem(CONSENT_STORAGE_KEY, "declined");
    render(<CookieConsent {...ANALYTICS_CONFIG} />);

    expect(screen.queryByRole("region", { name: /cookie consent/i })).toBeNull();
    expect(document.head.querySelectorAll("script")).toHaveLength(0);
  });

  test("CookieSettingsButton re-opens the banner so visitors can change their choice later", async () => {
    const user = userEvent.setup();
    localStorage.setItem(CONSENT_STORAGE_KEY, "declined");
    render(
      <>
        <CookieConsent {...ANALYTICS_CONFIG} />
        <CookieSettingsButton />
      </>,
    );

    expect(screen.queryByRole("region", { name: /cookie consent/i })).toBeNull();

    await user.click(screen.getByRole("button", { name: /cookie settings/i }));
    expect(screen.getByRole("region", { name: /cookie consent/i })).toBeDefined();

    await user.click(screen.getByRole("button", { name: /accept/i }));
    expect(readConsent()?.status).toBe("accepted");
    expect(document.head.querySelectorAll("script")).toHaveLength(2);
  });

  test("dismisses cleanly when localStorage is blocked", async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });

    render(<CookieConsent {...ANALYTICS_CONFIG} />);
    expect(screen.getByRole("region", { name: /cookie consent/i })).toBeDefined();

    await user.click(screen.getByRole("button", { name: /decline/i }));
    expect(screen.queryByRole("region", { name: /cookie consent/i })).toBeNull();
  });
});

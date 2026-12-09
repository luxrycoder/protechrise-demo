// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { MobileNav } from "@/components/mobile-nav";

vi.mock("next/link", () => ({
  default: ({ href, children, onClick }: { href: string; children: ReactNode; onClick?: () => void }) => (
    <a href={href} onClick={(event) => { event.preventDefault(); onClick?.(); }}>{children}</a>
  ),
}));

const LINKS = [{ href: "/tracks", label: "Tracks" }, { href: "/faq", label: "FAQ" }];

let growToDesktop: () => void = () => {};

beforeEach(() => {
  // jsdom has no matchMedia: a stub whose "change" listener the test can fire.
  window.matchMedia = ((query: string) => {
    const listeners = new Set<() => void>();
    const media = {
      matches: false, media: query,
      addEventListener: (_: string, fn: () => void) => void listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => void listeners.delete(fn),
    };
    growToDesktop = () => { media.matches = true; listeners.forEach((fn) => fn()); };
    return media as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
});
afterEach(cleanup);

const button = () => screen.getByRole("button", { name: /menu/i });

describe("mobile navigation (#18)", () => {
  test("starts closed, and the button opens and closes the panel", async () => {
    const user = userEvent.setup();
    render(<MobileNav links={LINKS} />);
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "Tracks" })).toBeNull();

    await user.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "Tracks" }).getAttribute("href")).toBe("/tracks");
    expect(screen.getByRole("link", { name: "FAQ" }).getAttribute("href")).toBe("/faq");

    await user.click(button());
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });

  test("the button points at the panel it controls", async () => {
    const user = userEvent.setup();
    render(<MobileNav links={LINKS} />);
    await user.click(button());
    const panel = screen.getByRole("navigation", { name: "Primary mobile" });
    expect(button().getAttribute("aria-controls")).toBe(panel.id);
  });

  test("choosing a link closes the menu (the page changes)", async () => {
    const user = userEvent.setup();
    render(<MobileNav links={LINKS} />);
    await user.click(button());
    await user.click(screen.getByRole("link", { name: "FAQ" }));
    expect(button().getAttribute("aria-expanded")).toBe("false");
  });

  test("Escape closes it and puts focus back on the button", async () => {
    const user = userEvent.setup();
    render(<MobileNav links={LINKS} />);
    await user.click(button());
    await user.keyboard("{Escape}");
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button());
  });

  test("it closes when the screen grows to the desktop layout", async () => {
    const user = userEvent.setup();
    render(<MobileNav links={LINKS} />);
    await user.click(button());
    growToDesktop();
    await vi.waitFor(() => expect(button().getAttribute("aria-expanded")).toBe("false"));
  });
});

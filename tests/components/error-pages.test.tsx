// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import ErrorPage from "@/app/error";
import GlobalError from "@/app/global-error";
import NotFound from "@/app/not-found";

vi.mock("next/link", () => ({
  default: ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

afterEach(cleanup);

function makeLeakyError(): Error & { digest?: string } {
  const err = new Error("SECRET_SITE_URL_MISSING: /internal/server/path.ts:42") as Error & { digest?: string };
  err.stack = "Error: SECRET_SITE_URL_MISSING\n    at loadSiteConfig (/app/src/lib/site-config.ts:18:11)";
  err.digest = "digest-abc123";
  return err;
}

describe("error boundary (src/app/error.tsx, #19)", () => {
  test("renders a calm branded message without leaking error message or stack trace", () => {
    const { container } = render(<ErrorPage error={makeLeakyError()} retry={vi.fn()} />);

    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    expect(screen.getByRole("link", { name: /home/i }).getAttribute("href")).toBe("/");
    expect(container.innerHTML).not.toContain("SECRET_SITE_URL_MISSING");
    expect(container.innerHTML).not.toContain("site-config.ts");
    expect(container.innerHTML).not.toContain("at loadSiteConfig");
  });

  test("calls retry when the visitor clicks Try again", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<ErrorPage error={makeLeakyError()} retry={retry} />);

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe("global error boundary (src/app/global-error.tsx, #19)", () => {
  test("renders a calm branded fallback without leaking error message or stack trace", () => {
    const { container } = render(<GlobalError error={makeLeakyError()} retry={vi.fn()} />, {
      container: document.documentElement,
    });

    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    expect(screen.getByRole("link", { name: /home/i }).getAttribute("href")).toBe("/");
    expect(container.innerHTML).not.toContain("SECRET_SITE_URL_MISSING");
    expect(container.innerHTML).not.toContain("site-config.ts");
    expect(container.innerHTML).not.toContain("at loadSiteConfig");
  });

  test("calls retry when the visitor clicks Try again", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(<GlobalError error={makeLeakyError()} retry={retry} />, {
      container: document.documentElement,
    });

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe("not-found page (src/app/not-found.tsx, #19)", () => {
  test("renders calm copy with links to home, tracks, and FAQ", () => {
    const { container } = render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: /page not found/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /home/i }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: /tracks/i }).getAttribute("href")).toBe("/tracks");
    expect(screen.getByRole("link", { name: /faq/i }).getAttribute("href")).toBe("/faq");
    expect(container.textContent).not.toMatch(/dev build yet/i);
  });
});

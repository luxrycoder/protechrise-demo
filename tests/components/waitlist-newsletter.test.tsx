// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import UnsubscribedPage from "@/app/unsubscribed/page";
import { WaitlistForm } from "@/components/waitlist-form";
import { NewsletterUnsubscribeView } from "@/features/newsletter/unsubscribe-view";
import { createApi } from "@/lib/api";

vi.mock("next/link", () => ({
  default: ({ href, children, className }: { href: string; children: ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
}));

afterEach(cleanup);

function makeApi(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  return createApi({ fetchImpl: vi.fn((url, init) => Promise.resolve(handler(String(url), init))) });
}

describe("WaitlistForm (#24)", () => {
  test("shows a clear message for an invalid email without calling the API", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.fn();
    const api = createApi({ fetchImpl: fetchSpy });

    render(<WaitlistForm api={api} tracks={["Frontend Development"]} />);
    await user.type(screen.getByLabelText(/email/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: /join waitlist/i }));

    expect(screen.getByRole("alert").textContent).toMatch(/valid email/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("submits valid email and optional track and confirms signup", async () => {
    const user = userEvent.setup();
    const api = makeApi(() => new Response(JSON.stringify({ ok: true }), { status: 200 }));

    render(<WaitlistForm api={api} tracks={["Frontend Development", "Data Analytics"]} />);
    await user.type(screen.getByLabelText(/email/i), "ada@example.com");
    await user.selectOptions(screen.getByLabelText(/track/i), "Data Analytics");
    await user.click(screen.getByRole("button", { name: /join waitlist/i }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toMatch(/on the waitlist/i);
    });
  });

  test("handles duplicate signups ('already-on-list') with a friendly message", async () => {
    const user = userEvent.setup();
    const api = makeApi(
      () => new Response(JSON.stringify({ ok: true, message: "already-on-list" }), { status: 200 }),
    );

    render(<WaitlistForm api={api} />);
    await user.type(screen.getByLabelText(/email/i), "dup@example.com");
    await user.click(screen.getByRole("button", { name: /join waitlist/i }));

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toMatch(/already on the waitlist/i);
    });
  });

  test("displays server validation error (e.g. disposable email)", async () => {
    const user = userEvent.setup();
    const api = makeApi(
      () => new Response(JSON.stringify({ ok: false, error: "Please use a non-disposable email address." }), { status: 400 }),
    );

    render(<WaitlistForm api={api} />);
    await user.type(screen.getByLabelText(/email/i), "test@mailinator.com");
    await user.click(screen.getByRole("button", { name: /join waitlist/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toMatch(/non-disposable/i);
    });
  });
});

describe("NewsletterUnsubscribeView (#24)", () => {
  test("shows invalid-link view immediately when token is missing", () => {
    const api = makeApi(() => new Response("{}", { status: 200 }));
    render(<NewsletterUnsubscribeView token="" api={api} />);

    expect(screen.getByRole("heading", { name: /not valid any more/i })).toBeDefined();
  });

  test("loads masked email and unsubscribes on confirm", async () => {
    const user = userEvent.setup();
    const api = makeApi((url) => {
      if (url.includes("unsubscribe-info")) {
        return new Response(JSON.stringify({ alreadyUnsubscribed: false, maskedEmail: "a***@example.com" }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    render(<NewsletterUnsubscribeView token="tok_123" api={api} />);

    await waitFor(() => {
      expect(screen.getByText(/a\*\*\*@example\.com/)).toBeDefined();
    });

    await user.click(screen.getByRole("button", { name: /^unsubscribe$/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /you are unsubscribed/i })).toBeDefined();
    });
  });

  test("shows done view immediately when alreadyUnsubscribed is true", async () => {
    const api = makeApi(
      () => new Response(JSON.stringify({ alreadyUnsubscribed: true }), { status: 200 }),
    );

    render(<NewsletterUnsubscribeView token="tok_done" api={api} />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /you are unsubscribed/i })).toBeDefined();
    });
  });

  test("shows invalid-link view on 404/410 and retryable error view on 500", async () => {
    const api404 = makeApi(() => new Response(JSON.stringify({ error: "not found" }), { status: 404 }));
    render(<NewsletterUnsubscribeView token="tok_bad" api={api404} />);
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /not valid any more/i })).toBeDefined();
    });

    cleanup();

    const api500 = makeApi(() => new Response(JSON.stringify({ error: "server error" }), { status: 500 }));
    render(<NewsletterUnsubscribeView token="tok_retry" api={api500} />);
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /could not load/i })).toBeDefined();
    });
  });
});

describe("UnsubscribedPage (#24)", () => {
  test("renders confirmation copy with links to home and status", () => {
    render(<UnsubscribedPage />);
    expect(screen.getByRole("heading", { name: /off the list/i })).toBeDefined();
    expect(screen.getByRole("link", { name: /homepage/i }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: /application status/i }).getAttribute("href")).toBe("/status");
  });
});

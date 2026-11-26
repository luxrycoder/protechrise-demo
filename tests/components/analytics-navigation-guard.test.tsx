// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { useAnalyticsNavigationGuard } from "@/lib/use-analytics-navigation-guard";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

type Probe = { gtag?: unknown };
const startAnalytics = () => { (window as Probe).gtag = () => {}; };

/** `onRoute` stands in for Next's <Link> handler. */
function Page({ reload, onRoute }: { readonly reload: () => void; readonly onRoute: () => void }) {
  useAnalyticsNavigationGuard(reload);
  const route = (event: React.MouseEvent) => { event.preventDefault(); onRoute(); };
  return (
    <>
      <a href="/status" onClick={route}>status</a>
      <a href="/public-page" onClick={route}>tracks</a>
    </>
  );
}

function click(name: string, init: MouseEventInit = {}) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  screen.getByText(name).dispatchEvent(event);
}

afterEach(() => {
  cleanup();
  pathname = "/";
  delete (window as Probe).gtag;
});

describe("useAnalyticsNavigationGuard (#21)", () => {
  test("keeps a link to a blocked page away from the client router while analytics run", () => {
    startAnalytics();
    const onRoute = vi.fn();
    render(<Page reload={vi.fn()} onRoute={onRoute} />);
    click("status");
    expect(onRoute).not.toHaveBeenCalled();
    click("tracks");
    expect(onRoute).toHaveBeenCalledTimes(1);
  });

  test("changes nothing when analytics are not running", () => {
    const onRoute = vi.fn();
    const reload = vi.fn();
    pathname = "/status";
    render(<Page reload={reload} onRoute={onRoute} />);
    click("status");
    expect(onRoute).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
  });

  test("leaves modified clicks alone", () => {
    startAnalytics();
    const onRoute = vi.fn();
    render(<Page reload={vi.fn()} onRoute={onRoute} />);
    click("status", { metaKey: true });
    expect(onRoute).toHaveBeenCalledTimes(1);
  });

  test("reloads a blocked page reached without a link click", () => {
    startAnalytics();
    const reload = vi.fn();
    const { rerender } = render(<Page reload={reload} onRoute={vi.fn()} />);
    expect(reload).not.toHaveBeenCalled();
    pathname = "/portal";
    rerender(<Page reload={reload} onRoute={vi.fn()} />);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

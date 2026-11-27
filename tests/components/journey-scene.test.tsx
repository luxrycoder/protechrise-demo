// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { JourneyScene } from "@/components/home/journey-scene";
import { JOURNEY_STEPS } from "@/components/home/journey-steps";
import { MOBILE_QUERY } from "@/components/home/use-viewport-mode";

let isMobile = false;

beforeEach(() => {
  isMobile = false;

  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
    root = null;
    rootMargin = "";
    scrollMargin = "";
    thresholds = [];
  };

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

  window.matchMedia = ((query: string) => ({
    matches: query === MOBILE_QUERY ? isMobile : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("JourneyScene desktop accessibility (#145)", () => {
  test("exposes all four steps in order to assistive technology on desktop, including links", () => {
    render(<JourneyScene />);

    // Only one accessible ordered list should be exposed (the visual accordion is aria-hidden)
    const lists = screen.getAllByRole("list");
    expect(lists).toHaveLength(1);

    const items = within(lists[0]!).getAllByRole("listitem");
    expect(items).toHaveLength(JOURNEY_STEPS.length);

    JOURNEY_STEPS.forEach((step, idx) => {
      const item = items[idx]!;
      expect(item.querySelector('[aria-hidden="true"]')).toBeNull();
      expect(item.textContent).toContain(step.title);
      // Plain text stripped of HTML tags should all be readable (not aria-hidden)
      const plainBody = step.html.replace(/<[^>]+>/g, "");
      expect(item.textContent).toContain(plainBody);
    });

    // Step 1's /apply link must be accessible in the exposed list
    const applyLink = within(lists[0]!).getByRole("link", { name: /our scholarship portal/i });
    expect(applyLink.getAttribute("href")).toBe("/apply");
  });

  test("hides the visual accordion from assistive tech and the tab order, but keeps its link clickable", () => {
    const { container } = render(<JourneyScene />);
    const allLists = Array.from(container.querySelectorAll("ol"));
    expect(allLists).toHaveLength(2);

    const visualList = allLists.find((ol) => ol.getAttribute("aria-hidden") === "true");
    expect(visualList).toBeDefined();
    // `inert` would block mouse clicks on the visible link.
    expect(visualList!.hasAttribute("inert")).toBe(false);
    const links = Array.from(visualList!.querySelectorAll("a"));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link.getAttribute("tabindex")).toBe("-1");

    const mirror = allLists.find((ol) => ol !== visualList)!;
    for (const link of mirror.querySelectorAll("a")) expect(link.hasAttribute("tabindex")).toBe(false);
  });

  test("renders all steps directly on mobile without the desktop accordion", () => {
    isMobile = true;
    const { container } = render(<JourneyScene />);

    // Mobile renders <article> per step and no desktop <ol>
    expect(container.querySelectorAll("ol")).toHaveLength(0);
    for (const step of JOURNEY_STEPS) {
      expect(screen.getByRole("heading", { name: step.title })).toBeDefined();
    }
  });
});

// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { GridCanvas } from "@/components/home/grid-canvas";

type MockMediaQueryList = {
  matches: boolean;
  media: string;
  listeners: Set<() => void>;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
  fire: () => void;
};

let resolutionQueries: MockMediaQueryList[] = [];
let ctx: {
  setTransform: ReturnType<typeof vi.fn>;
  clearRect: ReturnType<typeof vi.fn>;
  beginPath: ReturnType<typeof vi.fn>;
  moveTo: ReturnType<typeof vi.fn>;
  lineTo: ReturnType<typeof vi.fn>;
  stroke: ReturnType<typeof vi.fn>;
  strokeStyle: string;
  lineWidth: number;
};

function setDpr(value: number) {
  Object.defineProperty(window, "devicePixelRatio", {
    configurable: true,
    writable: true,
    value,
  });
}

beforeEach(() => {
  resolutionQueries = [];
  setDpr(1);

  ctx = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    strokeStyle: "",
    lineWidth: 1,
  };

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );

  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    width: 200,
    height: 100,
    top: 0,
    left: 0,
    right: 200,
    bottom: 100,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });

  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  window.matchMedia = ((query: string) => {
    const listeners = new Set<() => void>();
    const mql: MockMediaQueryList = {
      matches: false,
      media: query,
      listeners,
      addEventListener: vi.fn((event: string, fn: () => void) => {
        if (event === "change") listeners.add(fn);
      }),
      removeEventListener: vi.fn((event: string, fn: () => void) => {
        if (event === "change") listeners.delete(fn);
      }),
      fire: () => {
        for (const fn of [...listeners]) fn();
      },
    };
    if (query.includes("resolution:")) resolutionQueries.push(mql);
    return mql as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("GridCanvas DPR changes (#146)", () => {
  test("resizes and redraws when devicePixelRatio changes across multiple transitions", () => {
    const { container } = render(<GridCanvas><div>content</div></GridCanvas>);
    const canvas = container.querySelector("canvas")!;

    expect(canvas.width).toBe(200);
    expect(canvas.height).toBe(100);
    expect(resolutionQueries.map((q) => q.media)).toEqual(["(resolution: 1dppx)"]);

    // Move to a 2x display
    setDpr(2);
    resolutionQueries[0]!.fire();

    expect(canvas.width).toBe(400);
    expect(canvas.height).toBe(200);
    expect(ctx.setTransform).toHaveBeenLastCalledWith(2, 0, 0, 2, 0, 0);
    expect(ctx.stroke).toHaveBeenCalledTimes(2);
    expect(resolutionQueries.map((q) => q.media)).toEqual([
      "(resolution: 1dppx)",
      "(resolution: 2dppx)",
    ]);

    // Move to a 1.5x display — confirms the listener was re-created for the new DPR
    setDpr(1.5);
    resolutionQueries[1]!.fire();

    expect(canvas.width).toBe(300);
    expect(canvas.height).toBe(150);
    expect(ctx.setTransform).toHaveBeenLastCalledWith(1.5, 0, 0, 1.5, 0, 0);
    expect(ctx.stroke).toHaveBeenCalledTimes(3);
  });

  test("removes the active DPR listener on unmount", () => {
    const { unmount } = render(<GridCanvas><div>content</div></GridCanvas>);

    expect(resolutionQueries).toHaveLength(1);
    const activeQuery = resolutionQueries[0]!;
    expect(activeQuery.listeners.size).toBe(1);

    unmount();

    expect(activeQuery.removeEventListener).toHaveBeenCalledTimes(1);
    expect(activeQuery.listeners.size).toBe(0);

    // Firing after unmount must not redraw
    const strokesBefore = ctx.stroke.mock.calls.length;
    setDpr(2);
    activeQuery.fire();
    expect(ctx.stroke).toHaveBeenCalledTimes(strokesBefore);
  });
});

"use client";

import { useSyncExternalStore } from "react";

/** Matches the CSS breakpoint where the journey section switches from the pinned scene to the stacked layout. */
export const MOBILE_QUERY = "(max-width: 767px)";

/** `null` until the browser has hydrated: the server cannot know the viewport. */
export type ViewportMode = "mobile" | "desktop" | null;

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getSnapshot = (): ViewportMode => (window.matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop");
const getServerSnapshot = (): ViewportMode => null;

/** Lets a component mount only the layout that is on screen instead of both with one hidden by CSS. */
export function useViewportMode(): ViewportMode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

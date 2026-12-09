"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isAnalyticsBlockedPath, isAnalyticsBlockedUrl } from "@/lib/analytics-blocklist";
import { isAnalyticsLoaded } from "@/lib/consent";

/** The link a plain left click would follow in this tab, or null. */
function followedLink(event: MouseEvent): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
  if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return null;
  return link.origin === window.location.origin ? link : null;
}

/**
 * Analytics scripts cannot be unloaded, so once they run, a client-side navigation would carry them onto a blocked
 * page. Links to blocked pages therefore become full page loads, and a blocked page reached any other way (browser
 * back, for example) is reloaded, which starts it without the scripts.
 */
export function useAnalyticsNavigationGuard(reload: () => void = reloadPage): void {
  const pathname = usePathname();

  useEffect(() => {
    if (isAnalyticsLoaded() && isAnalyticsBlockedPath(pathname ?? "")) reload();
  }, [pathname, reload]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = followedLink(event);
      // Stopping here keeps the click from Next's <Link>; the browser then follows the href itself.
      if (link && isAnalyticsLoaded() && isAnalyticsBlockedUrl(link.href)) event.stopPropagation();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
}

function reloadPage(): void {
  window.location.reload();
}

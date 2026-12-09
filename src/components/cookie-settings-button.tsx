"use client";

import { OPEN_CONSENT_EVENT } from "@/lib/consent";

type Props = {
  readonly className?: string;
};

/** Re-opens the cookie consent banner from the site footer so visitors can change their choice later. */
export function CookieSettingsButton({ className }: Props) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      style={{
        background: "none",
        border: 0,
        padding: 0,
        font: "inherit",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      Cookie settings
    </button>
  );
}

/**
 * The one place every colour in this app is declared (W-02). CSS custom properties
 * (`src/app/globals.css`) are the right form for anything that renders in the DOM — this file
 * exists only for the handful of places that can't read a CSS variable:
 *
 * - `next/og` image generation (Satori) runs outside the browser/CSS cascade entirely.
 * - `viewport.themeColor` in `layout.tsx` is static metadata Next reads at module load, not CSS.
 *
 * Those consumers import from here instead of carrying their own literal copy. `tests/
 * design-tokens.test.ts` asserts these values match `globals.css`'s `:root` block exactly, so the
 * two representations of the same values can't silently drift apart.
 *
 * Values below are the approved brand (X-04, 14 Nov 2026) and mirror `src/styles/tokens.css`, the source of truth.
 * When one changes, change the other in the same commit: the test fails if only one does.
 */
export const tokens = {
  colorPrimary: "#047857",
  colorPrimaryBright: "#059669",
  colorPrimaryDeep: "#065f46",
  colorPrimaryPressed: "#065f46",
  colorBrandBright: "#059669",
  colorPrimaryTint: "#d1fae5",
  colorAccentMint: "#34d399",
  colorAccentWarm: "#f97316",
  colorAccentCream: "#ffedd5",
  colorAccentLavender: "#ede9fe",
  colorAccentSky: "#dbeafe",
  colorInk: "#111827",
  colorInkSoft: "#1f2937",
  colorMuted: "#6b7280",
  colorBorder: "#e5e7eb",
  colorBg: "#ffffff",
  colorBgWash: "#f0fdf4",
  colorBgCool: "#f8fafc",
  colorDanger: "#b91c1c",
  colorDangerTint: "#fee2e2",
  colorWarningInk: "#9a3412",
  /**
   * Used only by the track OG image today. Not in globals.css's token set — found as untracked
   * literals while centralizing colours for W-02, not introduced by it. Worth folding into the
   * main token set (as a second muted shade) once the brand is decided, rather than guessing a
   * visual change now.
   */
  colorOgCategoryLabel: "#374151",
  colorOgMetaText: "#4b5563",
} as const;

export type TokenName = keyof typeof tokens;

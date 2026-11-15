import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { tokens } from "@/styles/tokens";

/**
 * globals.css's :root block and src/styles/tokens.ts both carry colour values (see the comment
 * in globals.css for why). This is what stops them drifting apart silently: every CSS variable
 * that has a same-purpose entry in tokens.ts must have the exact same hex value in both places.
 */
const CSS_VAR_TO_TOKEN: Readonly<Record<string, keyof typeof tokens>> = {
  "--color-primary": "colorPrimary",
  "--color-primary-deep": "colorPrimaryDeep",
  "--color-primary-pressed": "colorPrimaryPressed",
  "--color-brand-bright": "colorBrandBright",
  "--color-primary-tint": "colorPrimaryTint",
  "--color-accent-mint": "colorAccentMint",
  "--color-ink": "colorInk",
  "--color-ink-soft": "colorInkSoft",
  "--color-muted": "colorMuted",
  "--color-border": "colorBorder",
  "--color-bg": "colorBg",
  "--color-bg-wash": "colorBgWash",
  "--color-bg-cool": "colorBgCool",
};

function cssRootValues(css: string): Record<string, string> {
  const rootBlock = css.match(/:root\s*{([^}]*)}/);
  const body = rootBlock?.[1];
  if (!body) throw new Error("No :root block found in globals.css");
  const values: Record<string, string> = {};
  for (const match of body.matchAll(/(--[a-z-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    const [, name, hex] = match;
    if (name && hex) values[name] = hex.toLowerCase();
  }
  return values;
}

describe("design tokens (W-02)", () => {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf-8");
  const cssValues = cssRootValues(css);

  test("globals.css actually declares every variable this test checks", () => {
    for (const cssVar of Object.keys(CSS_VAR_TO_TOKEN)) {
      expect(cssValues, cssVar).toHaveProperty(cssVar);
    }
  });

  test.each(Object.entries(CSS_VAR_TO_TOKEN))("%s matches tokens.%s", (cssVar, tokenName) => {
    expect(cssValues[cssVar]).toBe(tokens[tokenName].toLowerCase());
  });
});

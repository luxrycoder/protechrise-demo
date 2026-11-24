import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { tokens } from "@/styles/tokens";

/**
 * The tokens live in `src/styles/tokens.css`, a standalone file with nothing but custom properties, so another repo
 * (protechrise-platform) can vendor it as is. `src/styles/tokens.ts` mirrors the values for the few consumers that
 * cannot read CSS variables (next/og, viewport.themeColor). This file stops the two drifting apart, checks that the
 * approved brand roles are in place, and checks contrast.
 */
const root = process.cwd();
const tokensCss = readFileSync(join(root, "src/styles/tokens.css"), "utf-8");
const globalsCss = readFileSync(join(root, "src/app/globals.css"), "utf-8");

function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in tokens.css`);
  return css.slice(start, css.indexOf("}", start));
}

function valuesIn(body: string): Record<string, string> {
  const values: Record<string, string> = {};
  for (const m of body.matchAll(/(--[a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    const [, name, hex] = m;
    if (name && hex) values[name] = hex.toLowerCase();
  }
  return values;
}

const light = valuesIn(block(tokensCss, ":root"));
const dark = valuesIn(block(tokensCss, '[data-theme="dark"]'));

const CSS_VAR_TO_TOKEN: Readonly<Record<string, keyof typeof tokens>> = {
  "--color-primary": "colorPrimary",
  "--color-primary-bright": "colorPrimaryBright",
  "--color-primary-deep": "colorPrimaryDeep",
  "--color-primary-pressed": "colorPrimaryPressed",
  "--color-brand-bright": "colorBrandBright",
  "--color-primary-tint": "colorPrimaryTint",
  "--color-accent-mint": "colorAccentMint",
  "--color-accent-warm": "colorAccentWarm",
  "--color-accent-cream": "colorAccentCream",
  "--color-accent-lavender": "colorAccentLavender",
  "--color-accent-sky": "colorAccentSky",
  "--color-ink": "colorInk",
  "--color-ink-soft": "colorInkSoft",
  "--color-muted": "colorMuted",
  "--color-border": "colorBorder",
  "--color-bg": "colorBg",
  "--color-bg-wash": "colorBgWash",
  "--color-bg-cool": "colorBgCool",
  "--color-danger": "colorDanger",
  "--color-danger-tint": "colorDangerTint",
  "--color-warning-ink": "colorWarningInk",
};

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
function contrast(a: string, b: string): number {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Why a tokens file is not safe to vendor, or an empty list: only custom properties with a plain colour, length or var() value in
 * the two allowed rules, nothing else. protechrise-platform's sync refuses the same things, so a bad value fails here first.
 */
function tokenFileProblems(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const problems: string[] = [];
  if (/[\\@]|url\s*\(|image-set|attr\s*\(|expression\s*\(/i.test(text)) problems.push("an escape, an at-rule, url(), image-set(), attr() or expression()");
  if (text.replace(/[^{}]*\{[^{}]*\}/g, "").trim() !== "") problems.push("content outside the two rules");
  for (const m of text.matchAll(/([^{}]+)\{/g)) if (![":root", '[data-theme="dark"]'].includes((m[1] ?? "").trim())) problems.push(`a rule for "${(m[1] ?? "").trim()}"`);
  for (const m of text.matchAll(/^\s*([a-z-]+)\s*:/gm)) if (!(m[1] ?? "").startsWith("--")) problems.push(`a normal property "${m[1]}"`);
  for (const m of text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    if (!/^(#[0-9a-f]{3,8}|-?\d*\.?\d+(px|rem|em|%)?|var\(--[a-z0-9-]+\))$/i.test((m[2] ?? "").trim())) problems.push(`${m[1]} has a value that is not a plain colour, length or var()`);
  }
  return problems;
}

describe("tokens.css and tokens.ts", () => {
  test("tokens.css declares every variable tokens.ts mirrors", () => {
    for (const cssVar of Object.keys(CSS_VAR_TO_TOKEN)) expect(light, cssVar).toHaveProperty(cssVar);
  });

  test.each(Object.entries(CSS_VAR_TO_TOKEN))("%s matches tokens.%s", (cssVar, tokenName) => {
    expect(light[cssVar]).toBe(tokens[tokenName].toLowerCase());
  });

  test("tokens.css is only custom properties, so another repo can vendor it without side effects", () => {
    const withoutComments = tokensCss.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...withoutComments.matchAll(/([^{}]+)\{/g)].flatMap((m) => (m[1] ? [m[1].trim()] : []));
    expect(selectors).toEqual([":root", '[data-theme="dark"]']);
    const declarations = [...withoutComments.matchAll(/^\s*([a-z-]+)\s*:/gm)].flatMap((m) => (m[1] ? [m[1]] : []));
    expect(declarations.filter((name) => !name.startsWith("--"))).toEqual([]);
  });

  test("every value is a plain colour, length or var(): no url(), at-rule, escape or trailing content", () => {
    expect(tokenFileProblems(tokensCss)).toEqual([]);
  });

  test("the check itself rejects what it should", () => {
    const wrap = (body: string) => `:root {\n${body}\n}\n`;
    expect(tokenFileProblems(wrap("--a: #047857;\n--b: 10px;\n--c: var(--a);"))).toEqual([]);
    for (const bad of [
      wrap("--a: url(https://x.test/p);"),
      wrap("--a: u\\72l(https://x.test/p);"),
      wrap("--a: attr(data-x);"),
      `${wrap("--a: #fff;")}@import "https://x.test/a.css";`,
      `${wrap("--a: #fff;")}body { display: none }`,
      wrap("--a: calc(1px + 2px);"),
    ]) expect(tokenFileProblems(bad).length, bad).toBeGreaterThan(0);
  });

  test("globals.css imports tokens.css and does not declare a second copy of the colours", () => {
    expect(globalsCss).toContain("tokens.css");
    expect(globalsCss).not.toMatch(/--color-[a-z-]+:\s*#/);
  });
});

describe("the approved brand roles (X-04, approved 14 Nov 2026)", () => {
  test("#047857 is the canonical primary, #059669 the bright wordmark colour, #065f46 the pressed state", () => {
    expect(light["--color-primary"]).toBe("#047857");
    expect(light["--color-primary-bright"]).toBe("#059669");
    expect(light["--color-primary-pressed"]).toBe("#065f46");
  });

  test("the bright green is never used as text colour", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.css$/.test(name) && !full.endsWith("tokens.css")) {
          readFileSync(full, "utf-8").split("\n").forEach((line, i) => {
            if (/(^|[\s;{])color:\s*var\(--color-(primary|brand)-bright\)/.test(line)) offenders.push(`${full.replace(root + "/", "")}:${i + 1}`);
          });
        }
      }
    };
    walk(join(root, "src"));
    // The "Rise" in the wordmark is the one sanctioned use: a logo, not body text.
    expect(offenders).toEqual(["src/components/site-header.module.css:37"]);
  });
});

describe("contrast (WCAG AA, 4.5:1 for text)", () => {
  const ratio = (fg: string, bg: string, set: Record<string, string>) => {
    const [a, b] = [set[fg], set[bg]];
    if (!a || !b) throw new Error(`${fg} or ${bg} is not declared`);
    return contrast(a, b);
  };

  test.each([
    ["--color-primary", "--color-bg"],
    ["--color-primary", "--color-bg-wash"],
    ["--color-primary-pressed", "--color-primary-tint"],
    ["--color-ink", "--color-bg"],
    ["--color-ink", "--color-accent-warm"],
    ["--color-ink", "--color-accent-cream"],
    ["--color-ink", "--color-accent-lavender"],
    ["--color-ink", "--color-accent-sky"],
    ["--color-muted", "--color-bg"],
    ["--color-muted", "--color-bg-wash"],
    ["--color-danger", "--color-bg"],
    ["--color-danger", "--color-danger-tint"],
    ["--color-warning-ink", "--color-accent-cream"],
    ["--color-warning-ink", "--color-bg"],
  ])("light: %s on %s", (fg, bg) => {
    expect(ratio(fg, bg, light)).toBeGreaterThanOrEqual(4.5);
  });

  test("the bright green fails as text on white, which is why it is only for the wordmark", () => {
    expect(ratio("--color-primary-bright", "--color-bg", light)).toBeLessThan(4.5);
  });

  test.each([
    ["--color-primary", "--color-bg"],
    ["--color-primary", "--color-bg-cool"],
    ["--color-ink", "--color-bg"],
    ["--color-ink-soft", "--color-bg"],
    ["--color-muted", "--color-bg"],
    ["--color-muted", "--color-bg-cool"],
    ["--color-danger", "--color-bg"],
    ["--color-warning-ink", "--color-bg"],
  ])("dark: %s on %s", (fg, bg) => {
    expect(ratio(fg, bg, { ...light, ...dark })).toBeGreaterThanOrEqual(4.5);
  });

  test("dark mode follows the approved values: near-black background and the mint as primary", () => {
    expect(dark["--color-bg"]).toBe("#0b1110");
    expect(dark["--color-bg-cool"]).toBe("#111a17");
    expect(dark["--color-bg-wash"]).toBe("#0f1c17");
    expect(dark["--color-ink"]).toBe("#f3f4f6");
    expect(dark["--color-ink-soft"]).toBe("#d1d5db");
    expect(dark["--color-muted"]).toBe("#9ca3af");
    expect(dark["--color-border"]).toBe("#1f2937");
    expect(dark["--color-primary"]).toBe(light["--color-accent-mint"]);
  });
});

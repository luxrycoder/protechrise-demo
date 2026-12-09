import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { CUTOVER_MAP, cutoverRedirect, findCutoverEntry } from "@/lib/cutover-map";
import { LEGACY_REDIRECTS, isProxiedLegacyPath } from "@/lib/legacy-routes";

type Inventory = { pages: string[]; serverRoutes: string[]; files: string[] };
const inventory = JSON.parse(
  readFileSync(path.resolve(__dirname, "fixtures/legacy-public-paths.json"), "utf8"),
) as Inventory;
const legacyPaths = [...inventory.pages, ...inventory.serverRoutes, ...inventory.files];

const appDir = path.resolve(__dirname, "../src/app");
const publicDir = path.resolve(__dirname, "../public");
/** A path this app serves: an App Router page or route, a metadata file, or a file in public/. */
function servedHere(p: string): boolean {
  const clean = p.replace(/^\//, "").replace(/\/:rest\*$/, "");
  const dynamic = clean.replace(/:[a-z]+/g, "[slug]");
  const candidates = [
    path.join(appDir, dynamic, "page.tsx"),
    path.join(appDir, dynamic, "route.ts"),
    path.join(appDir, clean.replace(/\.(txt|xml)$/, ".ts")),
    path.join(appDir, clean),
    path.join(appDir, clean.replace(/-image$/, "-image.tsx")),
    path.join(publicDir, clean),
  ];
  return candidates.some((c) => existsSync(c));
}

/** One concrete URL for a map pattern, to exercise it. */
const sample = (p: string) => p.replace(":rest*", "a/b").replace(":code", "abc123").replace(":slug", "web-development");

describe("CUTOVER_MAP covers the legacy site", () => {
  test.each(legacyPaths)("%s has an entry", (p) => {
    expect(CUTOVER_MAP.some((e) => e.path === p)).toBe(true);
  });

  test("every entry is a legacy path (nothing invented)", () => {
    for (const e of CUTOVER_MAP) expect(legacyPaths, e.path).toContain(e.path);
  });

  test("paths are unique", () => {
    const paths = CUTOVER_MAP.map((e) => e.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  test("every concrete URL resolves to its own entry", () => {
    for (const e of CUTOVER_MAP) expect(findCutoverEntry(sample(e.path))?.path, e.path).toBe(e.path);
  });

  test("a path the legacy site never served has no entry", () => {
    expect(findCutoverEntry("/waitlist")).toBeNull();
    expect(findCutoverEntry("/dashboardx")).toBeNull();
    expect(findCutoverEntry("/tracks/a/b")).toBeNull();
  });
});

describe("CUTOVER_MAP is consistent with the rest of the app", () => {
  test('"web" entries are served by this app', () => {
    for (const e of CUTOVER_MAP.filter((x) => x.handling === "web")) expect(servedHere(e.path), e.path).toBe(true);
  });

  test("same-host redirects land on a page this app serves", () => {
    for (const e of CUTOVER_MAP.filter((x) => x.handling === "redirect" || x.handling === "retire")) {
      expect(e.to, e.path).toBeDefined();
      expect(servedHere(e.to as string), `${e.path} -> ${e.to}`).toBe(true);
    }
  });

  test('"proxy" is exactly the legacy proxy allow-list, and nothing else is proxied', () => {
    for (const e of CUTOVER_MAP) expect(isProxiedLegacyPath(sample(e.path)), e.path).toBe(e.handling === "proxy");
  });

  test("agrees with the always-on LEGACY_REDIRECTS", () => {
    for (const r of LEGACY_REDIRECTS) {
      const e = findCutoverEntry(r.source);
      expect(e?.handling, r.source).toBe("redirect");
      expect(e?.to, r.source).toBe(r.destination);
    }
  });

  test("platform entries point at a path, and open decisions name an issue", () => {
    for (const e of CUTOVER_MAP.filter((x) => x.handling === "platform")) expect(e.to, e.path).toMatch(/^\/[a-z]/);
    for (const e of CUTOVER_MAP.filter((x) => x.handling === "decision")) expect(e.issue, e.path).toMatch(/^(web|platform)#\d+$/);
  });
});

describe("cutoverRedirect", () => {
  const PLATFORM = "https://my.protechrise.com";

  test("same-host aliases are temporary and keep the query string", () => {
    expect(cutoverRedirect("/tracks.html", "?utm_source=x", PLATFORM)).toEqual({ location: "/tracks?utm_source=x", status: 307 });
    expect(cutoverRedirect("/og-default.png", "", null)).toEqual({ location: "/opengraph-image", status: 307 });
  });

  test("platform redirects are temporary and copy nothing from the request", () => {
    expect(cutoverRedirect("/login", "?next=https://evil.test", PLATFORM)).toEqual({ location: `${PLATFORM}/sign-in`, status: 307 });
    expect(cutoverRedirect("/dashboard/finance", "", PLATFORM)).toEqual({ location: `${PLATFORM}/admin`, status: 307 });
    expect(cutoverRedirect("/reset-password", "?token=t", PLATFORM)?.location).toBe(`${PLATFORM}/forgot-password`);
    expect(cutoverRedirect("/status", "?returnTo=/admin", PLATFORM)?.location).toBe(`${PLATFORM}/sign-in`);
  });

  test("/login keeps only a same-site returnTo, as platform #552 expects", () => {
    expect(cutoverRedirect("/login", "?returnTo=/sponsor", PLATFORM)?.location).toBe(`${PLATFORM}/sign-in?returnTo=%2Fsponsor`);
    expect(cutoverRedirect("/login.html", "?returnTo=%2Fadmin%3Fx%3D1&token=secret", PLATFORM)?.location).toBe(
      `${PLATFORM}/sign-in?returnTo=%2Fadmin%3Fx%3D1`,
    );
    for (const bad of ["https://evil.test", "//evil.test", "/\\evil.test", "evil", "/a\\b", "/a\nb", ""]) {
      const q = `?${new URLSearchParams({ returnTo: bad })}`;
      expect(cutoverRedirect("/login", q, PLATFORM)?.location, bad).toBe(`${PLATFORM}/sign-in`);
    }
  });

  test("a sponsored-student token moves into the path only when the platform would accept it", () => {
    for (const good of ["abcDEF123_-xyz", "a.b~c", "x", "t".repeat(512)]) {
      expect(cutoverRedirect("/sponsored", `?token=${good}`, PLATFORM)?.location, good).toBe(`${PLATFORM}/sponsored/${good}`);
    }
    expect(cutoverRedirect("/sponsored.html", "?token=%20abc%20", PLATFORM)?.location).toBe(`${PLATFORM}/sponsored/abc`);
    for (const bad of ["", "?token=", "?token=%20", "?token=../../admin", "?token=a..b", "?token=a%2Fb", "?token=a%255Cb", "?token=%25E0%25A4%25A", "?token=a%20b", `?token=${"t".repeat(513)}`]) {
      expect(cutoverRedirect("/sponsored", bad, PLATFORM)?.location, bad).toBe(`${PLATFORM}/sponsorship`);
    }
  });

  test("every flagged redirect is temporary, so a rollback leaves nothing cached", () => {
    for (const e of CUTOVER_MAP.filter((x) => x.to)) {
      const r = cutoverRedirect(e.path.replace(":rest*", "a"), "?token=abcdefgh1", "https://my.protechrise.com");
      expect(r?.status, e.path).toBe(307);
    }
  });

  test("with no platform origin, platform paths are left alone (404) rather than guessed", () => {
    expect(cutoverRedirect("/login", "", null)).toBeNull();
  });

  test("pages served here, proxied routes, gone files and open decisions never redirect", () => {
    for (const p of ["/", "/faq", "/apply", "/claim", "/r/abc", "/status/verify", "/assets/home-v2.js", "/join", "/discourse/sso", "/waitlist"]) {
      expect(cutoverRedirect(p, "?token=abcdefgh", PLATFORM), p).toBeNull();
    }
  });
});

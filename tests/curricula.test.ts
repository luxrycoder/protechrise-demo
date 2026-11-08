import { describe, expect, test } from "vitest";
import { CURRICULA, curriculumFor, type Curriculum } from "@/content/curricula";

const sample: readonly Curriculum[] = [
  { trackSlug: "a", modules: [{ title: "One", summary: "First." }, { title: "Two" }] },
  { trackSlug: "b", modules: [{ title: "Only" }] },
];

describe("curriculumFor", () => {
  test("finds a track's curriculum by slug", () => {
    expect(curriculumFor("a", sample)?.modules.map((m) => m.title)).toEqual(["One", "Two"]);
    expect(curriculumFor("b", sample)?.modules).toHaveLength(1);
  });

  test("returns null for a track with no entry, so the page shows no section at all", () => {
    expect(curriculumFor("missing", sample)).toBeNull();
    expect(curriculumFor("a", [])).toBeNull();
  });
});

describe("CURRICULA content", () => {
  test("each entry is a real curriculum: a unique slug, at least one module, and titled, unique modules", () => {
    expect(new Set(CURRICULA.map((c) => c.trackSlug)).size).toBe(CURRICULA.length);
    for (const c of CURRICULA) {
      expect(c.trackSlug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(c.modules.length).toBeGreaterThan(0);
      expect(new Set(c.modules.map((m) => m.title)).size).toBe(c.modules.length);
      for (const m of c.modules) {
        expect(m.title.trim()).not.toBe("");
        if (m.summary !== undefined) expect(m.summary.trim()).not.toBe("");
      }
    }
  });
});

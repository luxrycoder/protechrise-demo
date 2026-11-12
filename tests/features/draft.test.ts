import { describe, expect, test } from "vitest";
import { clearDraft, draftOf, loadDraft, restoredValues, saveDraft, type DraftStorage } from "@/features/application/draft";
import { emptyValues } from "@/features/application/fields";
import { formReducer, initialState } from "@/features/application/form-state";
import type { Track } from "@/lib/track-filters";

function memory(): DraftStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

const tracks = [{ name: "Frontend Development", slug: "frontend" }, { name: "Data Analytics", slug: "data" }] as unknown as readonly Track[];
const typed = { ...emptyValues(), firstName: "Ada", email: "ada@example.com", motivationEssay: "I want to build things.", preferredTrack: "Data Analytics", consent: true, refundPolicy: true, website: "spam" };

describe("application draft", () => {
  test("saves typed text and never the consent boxes or the honeypot", () => {
    const storage = memory();
    saveDraft(storage, "award", typed);
    const saved = JSON.parse([...storage.data.values()][0] ?? "");
    expect(saved).toEqual({ firstName: "Ada", email: "ada@example.com", motivationEssay: "I want to build things.", preferredTrack: "Data Analytics" });
    expect(draftOf(typed)).toEqual(saved);
  });

  test("restores after a refresh, and a different flow has its own draft", () => {
    const storage = memory();
    saveDraft(storage, "award", typed);
    expect(loadDraft(storage, "award")?.firstName).toBe("Ada");
    expect(loadDraft(storage, "payAtApply")).toBeNull();
  });

  test("an empty form removes the draft; clearing removes it too", () => {
    const storage = memory();
    saveDraft(storage, "award", typed);
    saveDraft(storage, "award", emptyValues());
    expect(storage.data.size).toBe(0);
    saveDraft(storage, "award", typed);
    clearDraft(storage, "award");
    expect(loadDraft(storage, "award")).toBeNull();
  });

  test("ignores anything that is not the shape we wrote", () => {
    for (const raw of ["not json", "[1]", "null", '{"firstName":5,"consent":true}', "{}"]) {
      const storage = memory();
      storage.setItem("pra-application-draft:v1:award", raw);
      expect(loadDraft(storage, "award")).toBeNull();
    }
    const storage = memory();
    storage.setItem("pra-application-draft:v1:award", '{"firstName":"Ada","consent":true,"evil":"x"}');
    expect(loadDraft(storage, "award")).toEqual({ firstName: "Ada" });
  });

  test("works without storage, and when storage throws", () => {
    const broken: DraftStorage = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("full"); }, removeItem: () => { throw new Error("blocked"); } };
    expect(() => saveDraft(null, "award", typed)).not.toThrow();
    expect(() => saveDraft(broken, "award", typed)).not.toThrow();
    expect(() => clearDraft(broken, "award")).not.toThrow();
    expect(loadDraft(null, "award")).toBeNull();
    expect(loadDraft(broken, "award")).toBeNull();
  });

  test("a track from the link wins; a drafted track that no longer exists is dropped", () => {
    expect(restoredValues({ preferredTrack: "Data Analytics" }, "Frontend Development", tracks).preferredTrack).toBe("Frontend Development");
    expect(restoredValues({ preferredTrack: "Data Analytics" }, "", tracks).preferredTrack).toBe("Data Analytics");
    expect(restoredValues({ preferredTrack: "Gone Track" }, "", tracks).preferredTrack).toBe("");
  });

  test("the restore action fills the form and the consent boxes stay unticked", () => {
    const values = restoredValues({ firstName: "Ada" }, "", tracks);
    const state = formReducer(initialState(), { type: "restore", values });
    expect(state.values.firstName).toBe("Ada");
    expect(state.values.consent).toBe(false);
    expect(state.step).toBe(1);
  });
});

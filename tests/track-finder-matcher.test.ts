import { describe, expect, test } from "vitest";
import { INTEREST_KEYWORDS, matchTracks, resultsNote } from "@/features/track-finder/matcher";
import { QUESTIONS } from "@/features/track-finder/questions";
import type { Track } from "@/lib/track-filters";

const track = (name: string, category: string | null): Track => ({
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  category,
  blurb: null,
  color: null,
  sortOrder: 1,
});

const TRACKS: readonly Track[] = [
  track("Frontend Development", "Software"),
  track("Backend Development", "Software"),
  track("Data Analytics", "Data"),
  track("Cybersecurity", "Security"),
  track("Digital Marketing", "Business"),
  track("Product Management", "Business"),
  track("AI Automation", "AI"),
];

const interest = (value: string) => [{ questionId: "interest", value }];
const names = (tracks: readonly Track[]) => tracks.map((t) => t.name);

describe("matchTracks", () => {
  test("narrows to the tracks that match the interest", () => {
    expect(names(matchTracks(interest("code"), TRACKS).tracks)).toEqual(["Frontend Development", "Backend Development"]);
    expect(names(matchTracks(interest("data"), TRACKS).tracks)).toEqual(["Data Analytics", "AI Automation"]);
    expect(names(matchTracks(interest("security"), TRACKS).tracks)).toEqual(["Cybersecurity"]);
    expect(names(matchTracks(interest("marketing"), TRACKS).tracks)).toEqual(["Digital Marketing"]);
    expect(names(matchTracks(interest("products"), TRACKS).tracks)).toEqual(["Product Management"]);
    expect(matchTracks(interest("code"), TRACKS).narrowed).toBe(true);
  });

  test("falls back to the whole list when nothing matches, and says so", () => {
    const result = matchTracks(interest("design"), TRACKS);
    expect(result.tracks).toEqual(TRACKS);
    expect(result.narrowed).toBe(false);
  });

  test("falls back to the whole list for a missing or unknown interest answer", () => {
    expect(matchTracks([], TRACKS)).toEqual({ tracks: TRACKS, narrowed: false });
    expect(matchTracks(interest("astrology"), TRACKS)).toEqual({ tracks: TRACKS, narrowed: false });
  });

  test("never returns a track that is not in the input list", () => {
    for (const option of QUESTIONS.flatMap((q) => q.options)) {
      const subset = TRACKS.slice(2, 5);
      for (const t of matchTracks(interest(option.value), subset).tracks) expect(subset).toContain(t);
    }
    expect(matchTracks(interest("code"), []).tracks).toEqual([]);
  });

  test("matches whole words only, so 'data' does not match 'database'", () => {
    const tracks = [track("Database Administration", "Infrastructure")];
    expect(matchTracks(interest("data"), tracks).narrowed).toBe(false);
  });

  test("every interest option in the quiz has keywords, so none is a dead end", () => {
    const interestQuestion = QUESTIONS.find((q) => q.id === "interest");
    for (const option of interestQuestion?.options ?? []) expect(INTEREST_KEYWORDS[option.value]?.length).toBeGreaterThan(0);
  });
});

describe("resultsNote", () => {
  test("only states facts the site already makes", () => {
    expect(resultsNote([])).toBe("Every track runs 3 months, live in the evenings.");
    expect(resultsNote([{ questionId: "experience", value: "none" }])).toContain("No experience needed");
    expect(resultsNote([{ questionId: "experience", value: "lots" }])).not.toContain("No experience needed");
  });
});

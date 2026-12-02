import { beforeEach, describe, expect, test, vi } from "vitest";
import { FEE } from "@/content/new-home/fee";
import { REACH } from "@/content/new-home/reach";
import { TRACKS } from "@/content/new-home/tracks";
import { loadFee, loadReach, loadTracks } from "@/lib/new-home/data";
import { fmt, initials, platformOf, safeColor, trackOfPost, weekSpan } from "@/lib/new-home/tracks";

const live = vi.hoisted(() => ({ tracks: null as unknown, terms: null as unknown, countries: null as unknown }));
vi.mock("@/lib/tracks", () => ({ loadTracks: async () => live.tracks }));
vi.mock("@/lib/fee", () => ({ loadPublicTerms: async () => live.terms }));
vi.mock("@/lib/applicant-countries", () => ({ loadApplicantCountries: async () => live.countries }));

beforeEach(() => {
  live.tracks = null;
  live.terms = { fee: null, tuition: null, scholarshipPercent: null };
  live.countries = null;
});

describe("new home data", () => {
  test("falls back to the bundled snapshot when the API is down", async () => {
    expect(await loadTracks()).toEqual({ tracks: TRACKS, isOpen: false });
    expect(await loadFee()).toBe(FEE);
    expect(await loadReach()).toBe(REACH);
  });

  test("live tracks keep the snapshot's modules and fill in missing fields", async () => {
    const known = TRACKS[0]!;
    live.tracks = {
      isOpen: true,
      payAtApply: false,
      tracks: [
        { slug: known.slug, name: "Renamed", category: null, blurb: null, color: "2563EB", enrolleeCount: 42 },
        { slug: "brand-new", name: "Brand new", category: "Tech", blurb: "New", color: null, enrolleeCount: null },
      ],
    };
    const { tracks: [a, b], isOpen } = await loadTracks();
    expect(isOpen).toBe(true);
    expect(a).toMatchObject({ slug: known.slug, name: "Renamed", category: known.category, blurb: known.blurb, color: "#2563EB", applied: 42, modules: known.modules });
    expect(b).toMatchObject({ slug: "brand-new", category: "Tech", color: "#0E9F6E", modules: [] });
  });

  test("uses the live fee and countries when the API has them", async () => {
    live.terms = { fee: "₦10,000", tuition: "₦300,000", scholarshipPercent: 95 };
    live.countries = { totalCountries: 1, countries: [{ name: "Ghana", count: 3 }] };
    expect(await loadFee()).toEqual({ fee: "₦10,000", tuition: "₦300,000", scholarshipPercent: 95 });
    expect(await loadReach()).toEqual({ totalCountries: 1, countries: [{ name: "Ghana", count: 3 }] });
  });

  test("a partial fee answer keeps the whole snapshot", async () => {
    live.terms = { fee: "₦10,000", tuition: null, scholarshipPercent: 95 };
    expect(await loadFee()).toBe(FEE);
  });
});

describe("new home track helpers", () => {
  test("weekSpan clamps to the 12 weeks and picks the stage", () => {
    expect(weekSpan({ title: "", weeks: "Weeks 5-6" }, 0)).toEqual({ from: 5, to: 6, stage: 1 });
    expect(weekSpan({ title: "", weeks: "" }, 2)).toEqual({ from: 3, to: 3, stage: 0 });
    expect(weekSpan({ title: "", weeks: "Week 15" }, 0)).toEqual({ from: 12, to: 12, stage: 2 });
  });

  test("small formatters", () => {
    expect(safeColor("#ABCDEF")).toBe("#ABCDEF");
    expect(safeColor("red; x")).toBe("#0e9f6e");
    expect(fmt(12345)).toBe("12,345");
    expect(fmt()).toBeNull();
    expect(initials("ada  okafor eze")).toBe("AO");
    expect(platformOf("https://www.linkedin.com/posts/x")).toBe("LinkedIn");
    expect(platformOf("https://example.com")).toBe("Post");
    expect(trackOfPost({ quote: "", name: "", role: "", url: "", tags: ["Data Analysis"] })).toBe("data");
  });
});

import type { Track } from "@/lib/track-filters";
import { INTEREST_QUESTION_ID } from "./questions";
import type { FinderAnswer } from "./types";

/**
 * Words that tie an interest to a track. A track matches when one of them appears as a whole word in its
 * category or name. Category and track names come from the live API, so this matches on words instead of
 * hard-coding names that could change.
 */
export const INTEREST_KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  products: ["product", "project", "management"],
  code: ["software", "development", "developer", "engineering", "frontend", "backend", "web", "cloud", "mobile"],
  data: ["data", "analytics", "analysis", "ai", "automation", "machine"],
  design: ["design", "ux", "ui", "graphic"],
  security: ["security", "cybersecurity"],
  marketing: ["marketing", "growth", "content", "social"],
};

export type FinderResult = {
  readonly tracks: readonly Track[];
  /** False when nothing matched, so `tracks` is the whole live list rather than a recommendation. */
  readonly narrowed: boolean;
};

const escape = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function mentions(text: string, words: readonly string[]): boolean {
  return words.some((word) => new RegExp(`\\b${escape(word)}\\b`, "i").test(text));
}

/**
 * Narrows the live track list by the interest answer. It never invents a recommendation: the result is always a
 * subset of `tracks`, and when nothing matches (or the answer is missing or unknown) it is the whole list.
 */
export function matchTracks(answers: readonly FinderAnswer[], tracks: readonly Track[]): FinderResult {
  const interest = answers.find((a) => a.questionId === INTEREST_QUESTION_ID)?.value;
  const words = interest ? INTEREST_KEYWORDS[interest] : undefined;
  if (!words) return { tracks, narrowed: false };

  const matched = tracks.filter((track) => mentions(`${track.category ?? ""} ${track.name}`, words));
  return matched.length > 0 ? { tracks: matched, narrowed: true } : { tracks, narrowed: false };
}

/** A short, honest note for the results screen, built only from facts the site already states. */
export function resultsNote(answers: readonly FinderAnswer[]): string {
  const value = (id: string) => answers.find((a) => a.questionId === id)?.value;
  const parts = ["Every track runs 3 months, live in the evenings."];
  if (value("experience") === "none" || value("experience") === "some") {
    parts.unshift("No experience needed: every track starts from the fundamentals.");
  }
  if (value("time") === "full-time") parts.push("That leaves your days free for practice and projects.");
  return parts.join(" ");
}

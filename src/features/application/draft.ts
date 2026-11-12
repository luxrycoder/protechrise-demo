import { emptyValues, type FlowId, type FormValues, type TextFieldId } from "@/features/application/fields";
import type { Track } from "@/lib/track-filters";

/**
 * The in-browser draft of the application (issue #37): what the applicant has typed, kept in sessionStorage so a
 * refresh does not lose a long essay. It never leaves the browser, ends with the tab, and is cleared on a
 * successful submit. The two consent boxes and the honeypot are never saved: consent must be given on this visit.
 */

/** The part of the Storage interface used here, so tests can pass a plain object. */
export type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const NOT_SAVED: readonly string[] = ["website", "consent", "refundPolicy"];
const KEY_PREFIX = "pra-application-draft:v1:";

/** A draft is a plain map of text field to text. */
export type Draft = Partial<Record<TextFieldId, string>>;

const keyFor = (flow: FlowId) => `${KEY_PREFIX}${flow}`;
const TEXT_FIELDS = Object.keys(emptyValues()).filter((field) => !NOT_SAVED.includes(field)) as TextFieldId[];

/** The browser's sessionStorage, or null where it is blocked or missing (private modes, some embedded views). */
export function browserDraftStorage(): DraftStorage | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage;
  } catch {
    return null;
  }
}

/** The draft's savable part: text fields with something in them. */
export function draftOf(values: FormValues): Draft {
  const draft: Draft = {};
  for (const field of TEXT_FIELDS) if (values[field] !== "") draft[field] = values[field];
  return draft;
}

export function saveDraft(storage: DraftStorage | null, flow: FlowId, values: FormValues): void {
  if (!storage) return;
  try {
    const draft = draftOf(values);
    if (Object.keys(draft).length === 0) storage.removeItem(keyFor(flow));
    else storage.setItem(keyFor(flow), JSON.stringify(draft));
  } catch {
    // Storage full or refused: the form still works, it just cannot be restored.
  }
}

export function clearDraft(storage: DraftStorage | null, flow: FlowId): void {
  try {
    storage?.removeItem(keyFor(flow));
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

/** The saved draft, or null when there is none or it is not the shape we wrote (anything unknown is dropped). */
export function loadDraft(storage: DraftStorage | null, flow: FlowId): Draft | null {
  try {
    const raw = storage?.getItem(keyFor(flow));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
    const draft: Draft = {};
    for (const field of TEXT_FIELDS) {
      const value = (parsed as Record<string, unknown>)[field];
      if (typeof value === "string" && value !== "") draft[field] = value;
    }
    return Object.keys(draft).length > 0 ? draft : null;
  } catch {
    return null;
  }
}

/**
 * The form values to restore: the draft laid over an empty form. A track chosen by a link (`?track=`) wins over
 * the drafted one, and a drafted track that is no longer in the live list is dropped.
 */
export function restoredValues(draft: Draft, initialTrack: string, tracks: readonly Track[]): FormValues {
  const values: FormValues = { ...emptyValues(), ...draft };
  const drafted = tracks.some((track) => track.name === values.preferredTrack) ? values.preferredTrack : "";
  return { ...values, preferredTrack: initialTrack || drafted };
}

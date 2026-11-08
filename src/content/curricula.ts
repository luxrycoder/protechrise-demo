// What each track covers, module by module. Static content, like testimonials.ts and home-faq.ts: it changes
// rarely, so it needs no API field.
//
// This is empty on purpose. It needs the real module titles from whoever owns the curriculum, and a made-up
// syllabus would be a false promise to applicants. A track with no entry simply gets no "What you'll learn"
// section (curriculumFor returns null), so adding an entry is all it takes to turn it on:
//
//   { trackSlug: "frontend-development", modules: [{ title: "HTML & CSS foundations", summary: "..." }, ...] },
//
// `trackSlug` must match the slug the API returns for the track.

export type CurriculumModule = { readonly title: string; readonly summary?: string };
export type Curriculum = { readonly trackSlug: string; readonly modules: readonly CurriculumModule[] };

export const CURRICULA: readonly Curriculum[] = [];

export function curriculumFor(slug: string, curricula: readonly Curriculum[] = CURRICULA): Curriculum | null {
  return curricula.find((c) => c.trackSlug === slug) ?? null;
}

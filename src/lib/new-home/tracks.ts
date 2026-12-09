import type { Module, Testimonial } from "@/content/new-home/types";

/** Two-letter badge per track. */
export const CODES: Record<string, string> = {
  frontend: "FE", backend: "BE", cloud: "CL", mobile: "MB", data: "DA", "ai-prompt": "PE", "ai-auto": "AA",
  product: "PM", project: "PJ", virtual: "VA", marketing: "DM", cyber: "CY", design: "PD",
};

/** Beginner → expert: the 12 weeks in three stages, by the week each module starts. */
export const STAGES = [
  { name: "Beginner", weeks: "Weeks 1–4", note: "Foundations, from zero" },
  { name: "Intermediate", weeks: "Weeks 5–8", note: "Core skills and tools" },
  { name: "Expert", weeks: "Weeks 9–12", note: "Advanced work and your portfolio project" },
] as const;

/** Week span of a module, clamped to the 12-week course. */
export function weekSpan(m: Module, i: number) {
  const w = String(m.weeks || "").match(/\d+/g) ?? [String(i + 1)];
  const from = Math.max(1, Math.min(12, Number(w[0])));
  const to = Math.max(from, Math.min(12, Number(w[1] ?? w[0])));
  const stage: 0 | 1 | 2 = from <= 4 ? 0 : from <= 8 ? 1 : 2;
  return { from, to, stage };
}

/** The track cards' photo: someone doing that track's work (Pexels, free licence; credits in public/img/tracks/photo/CREDITS.json). */
export const trackPhoto = (slug: string) => `/img/tracks/photo/${slug}.jpg`;
export const safeColor = (c?: string) => (/^#[0-9a-f]{6}$/i.test(c ?? "") ? c! : "#0e9f6e");
export const fmt = (n?: number) => (typeof n === "number" ? n.toLocaleString("en-US") : null);
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
export const two = (n: number) => String(n).padStart(2, "0");

const TAG_TO_SLUG: Record<string, string> = {
  Frontend: "frontend", "Data Analytics": "data", "Data Analysis": "data", "Digital Marketing": "marketing", "AI Automation": "ai-auto",
};
/** The track a student post is about, from its first tag. */
export const trackOfPost = (t: Testimonial) => TAG_TO_SLUG[t.tags[0] ?? ""];

export function platformOf(url: string) {
  if (/linkedin\.com/.test(url)) return "LinkedIn";
  if (/instagram\.com/.test(url)) return "Instagram";
  if (/tiktok\.com/.test(url)) return "TikTok";
  return "Post";
}

import { PROCESS_STEPS } from "@/content/home";

export type Step = { readonly id: string; readonly n: string; readonly title: string; readonly html: string };

/** The four process steps, straight from the content file so the page and this section never drift apart. */
export const JOURNEY_STEPS: readonly Step[] = PROCESS_STEPS.map((s) => ({ id: `step-${s.number}`, n: `${s.number}.`, title: s.title, html: s.html }));

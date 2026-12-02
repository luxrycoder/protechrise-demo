/** Scroll timeline of the 3D Process, in "steps": the student stretches out and her phone pops out of her hand (INTRO), then one step per stage. */
export const INTRO = 2.4;
export const STEPS = 6;
export const SPAN = INTRO + STEPS;

/** The stage showing at timeline position t (the intro counts as the first stage). */
export const stageAt = (t: number) => Math.min(STEPS - 1, Math.max(0, Math.floor(t - INTRO)));

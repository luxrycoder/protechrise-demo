"use client";

import styles from "./journey.module.css";
import { Artboards } from "./step-artboards";
import { Briefcase } from "./step-briefcase";
import { Clipboard } from "./step-clipboard";
import { Laptop } from "./step-laptop";
import { JOURNEY_STEPS } from "./journey-steps";

const STEP_OBJECTS = [Clipboard, Laptop, Artboards, Briefcase] as const;

/** Desktop: all four objects are mounted; the active one assembles and the others disassemble. */
export function LearningJourneyVisual({ step }: { step: number }) {
  return (
    <svg viewBox="80 200 640 688" className={styles.svg} role="img" aria-label={`Illustration for step ${step + 1} of ${JOURNEY_STEPS.length}: ${JOURNEY_STEPS[step]?.title ?? ""}`}>
      {STEP_OBJECTS.map((Piece, i) => (
        <Piece key={i} active={step === i} />
      ))}
    </svg>
  );
}

/** One step's illustration for the stacked mobile layout. */
export function StepIllustration({ index }: { index: number }) {
  const Piece = STEP_OBJECTS[index];
  if (!Piece) return null;
  return (
    <svg viewBox="80 200 640 688" className={styles.mSvg} aria-hidden="true" focusable="false">
      <Piece inView />
    </svg>
  );
}

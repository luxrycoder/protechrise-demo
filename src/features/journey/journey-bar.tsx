import { STAGES, STAGE_LABELS, type Journey, type Stage } from "@/features/journey/journey";
import styles from "@/features/journey/journey-bar.module.css";

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
      <path d="M3 8.5L6.2 11.5L13 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The shared stage stepper: a filled marker + checkmark for a done stage, a highlighted ring for the current one,
 * a plain numbered ring for stages still ahead (which are shown but are not links). The current stage is announced
 * to screen readers; wraps onto two rows rather than scrolling at narrow widths.
 */
export function JourneyBar({ stage }: { readonly stage: Stage }) {
  const currentIndex = STAGES.indexOf(stage);
  return (
    <ol className={styles.bar} aria-label="Your journey">
      {STAGES.map((s, i) => {
        const state = i < currentIndex ? "done" : i === currentIndex ? "current" : "upcoming";
        return (
          <li key={s} className={`${styles.step} ${styles[state]}`} aria-current={state === "current" ? "step" : undefined}>
            <span className={styles.marker} aria-hidden="true">{state === "done" ? <CheckIcon /> : i + 1}</span>
            <span className={styles.label}>{STAGE_LABELS[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** The one "your next step" card: a compact callout, not a full-width banner. Renders nothing when there is no step yet. */
export function NextStepCard({ step }: { readonly step: Journey["step"] }) {
  if (!step) return null;
  return (
    <div className={styles.card} aria-labelledby="next-step-title">
      <span className={styles.icon} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16" focusable="false">
          <path d="M3 8h9M8 3.5L12.5 8L8 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div className={styles.content}>
        <p className={styles.eyebrow}>Your next step</p>
        <p id="next-step-title" className={styles.title}>{step.title}</p>
        {step.body ? <p className={styles.body}>{step.body}</p> : null}
        {step.action ? <a className={styles.action} href={step.action.href}>{step.action.label}</a> : null}
      </div>
    </div>
  );
}

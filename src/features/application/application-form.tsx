"use client";

import { useEffect, useReducer, useRef, useState, type FormEvent } from "react";
import { STEP_NAMES, STEPS, TOTAL_STEPS, type CheckboxFieldId, type FieldId, type TextFieldId } from "@/features/application/fields";
import { firstInvalidStep, formReducer, initialState } from "@/features/application/form-state";
import { StepAbout } from "@/features/application/steps/step-about";
import { StepBackground } from "@/features/application/steps/step-background";
import { StepScholarship } from "@/features/application/steps/step-scholarship";
import type { StepProps } from "@/features/application/steps/step-types";
import { submitApplication, type SubmitHandler } from "@/features/application/submit";
import { buildApplicationInput } from "@/features/application/validation";
import type { Track } from "@/lib/track-filters";
import styles from "./application.module.css";

type Props = {
  readonly tracks: readonly Track[];
  /** The live onboarding fee like "₦19,500", or null when unavailable. */
  readonly fee: string | null;
  /** Overridable for tests; defaults to the typed API client. */
  readonly submit?: SubmitHandler;
};

type Status = { readonly kind: "idle" | "submitting" | "waiting" | "done" } | { readonly kind: "error"; readonly message: string };

function browserTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

const BUTTON_TEXT = { idle: "Submit Application", submitting: "Submitting...", waiting: "Still saving, please keep this page open...", done: "Submit Application", error: "Submit Application" } as const;

/**
 * The three-step scholarship application. All state lives in a pure reducer (form-state.ts); this component
 * wires it to the page: step navigation, focus management for keyboard and screen-reader users, and submission.
 */
export function ApplicationForm({ tracks, fee, submit = submitApplication }: Props) {
  const [state, dispatch] = useReducer(formReducer, undefined, () => initialState());
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const headings = useRef<Record<number, HTMLHeadingElement | null>>({});
  const mounted = useRef(false);

  // Move focus to the new step's heading, but not on first render.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    headings.current[state.step]?.focus();
  }, [state.step]);

  // After a failed Next/Submit, focus the first field that needs attention.
  useEffect(() => {
    if (state.focusField) document.getElementById(state.focusField)?.focus();
  }, [state.focusField, state.summary]);

  const stepProps: StepProps = {
    values: state.values,
    errors: state.errors,
    onChange: (field: TextFieldId, value: string) => dispatch({ type: "change", field, value }),
    onToggle: (field: CheckboxFieldId, checked: boolean) => dispatch({ type: "toggle", field, checked }),
    onBlur: (field: FieldId) => dispatch({ type: "blur", field }),
  };

  const busy = status.kind === "submitting" || status.kind === "waiting";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // Enter inside an earlier step means "Next", never a submission.
    if (state.step < TOTAL_STEPS) {
      dispatch({ type: "next" });
      return;
    }
    if (busy || tracks.length === 0) return;
    if (firstInvalidStep(state.values) !== null) {
      dispatch({ type: "submitAttempt" });
      return;
    }
    setStatus({ kind: "submitting" });
    const result = await submit(buildApplicationInput(state.values, { timezone: browserTimezone() }), {
      onWait: () => setStatus({ kind: "waiting" }),
    });
    setStatus(result.ok ? { kind: "done" } : { kind: "error", message: result.error.message });
  }

  if (status.kind === "done") {
    return (
      <div className={`${styles.shell} ${styles.success}`} role="status">
        <h2 className={styles.stepHeading}>Application received</h2>
        <p>Thank you. We have your application and will email you about the next steps.</p>
      </div>
    );
  }

  const errorText = state.summary || (status.kind === "error" ? status.message : "");

  return (
    <form className={styles.shell} onSubmit={handleSubmit} noValidate aria-label="Scholarship application">
      <div className={styles.progress}>
        <div className={styles.track} aria-hidden="true">
          <div className={styles.fill} style={{ transform: `scaleX(${(state.step - 1) / (TOTAL_STEPS - 1)})` }} />
        </div>
        <ol className={styles.steps}>
          {STEPS.map((step) => (
            <li key={step}>
              <button
                type="button"
                className={[styles.stepButton, step === state.step ? styles.stepActive : "", step < state.step ? styles.stepDone : ""].join(" ")}
                disabled={step > state.maxStep}
                aria-current={step === state.step ? "step" : undefined}
                onClick={() => dispatch({ type: "goto", step })}
              >
                <span className={styles.stepNumber}>{step}</span>
                <span className={styles.stepLabelText}>{STEP_NAMES[step - 1]}</span>
                <span className="sr-only">{`Go to step ${step}: ${STEP_NAMES[step - 1]}`}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className={styles.stepCaption} aria-live="polite">
          Step {state.step} of {TOTAL_STEPS} · {STEP_NAMES[state.step - 1]}
        </p>
      </div>

      {/* Honeypot: real applicants never see or fill this. The server accepts a filled one silently. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" value={state.values.website} onChange={(event) => dispatch({ type: "change", field: "website", value: event.target.value })} />
      </div>

      {errorText ? (
        <div className={styles.summary} role="alert">
          {errorText}
        </div>
      ) : null}

      <h2 className={styles.stepHeading} tabIndex={-1} ref={(node) => void (headings.current[state.step] = node)}>
        {state.step === 1 ? "About you" : state.step === 2 ? "Background, Commitment & Goals" : "Scholarship Context & Consent"}
      </h2>

      {state.step === 1 ? <StepAbout {...stepProps} /> : null}
      {state.step === 2 ? <StepBackground {...stepProps} tracks={tracks} /> : null}
      {state.step === 3 ? <StepScholarship {...stepProps} fee={fee} /> : null}

      <div className={styles.actions}>
        {state.step > 1 ? (
          <button type="button" className="btn btn-ghost" onClick={() => dispatch({ type: "back" })} disabled={busy}>
            ← Back
          </button>
        ) : (
          <span />
        )}
        {/* The keys matter: without them React reuses one <button> node and flips its type from "button" to
            "submit" while the Next click is still being handled, so the browser then submits the form. */}
        {state.step < TOTAL_STEPS ? (
          <button key="next" type="button" className="btn btn-primary" onClick={() => dispatch({ type: "next" })}>
            Next →
          </button>
        ) : (
          <button key="submit" type="submit" className="btn btn-primary" disabled={busy || tracks.length === 0}>
            {BUTTON_TEXT[status.kind]}
          </button>
        )}
      </div>
    </form>
  );
}

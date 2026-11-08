"use client";

import { useEffect, useRef, useState } from "react";
import { GridCanvas } from "./grid-canvas";
import { InlineHtml } from "@/components/inline-html";
import { HOME } from "@/content/home";
import { LearningJourneyVisual, StepIllustration } from "./learning-journey";
import { JOURNEY_STEPS as steps } from "./journey-steps";
import styles from "./journey.module.css";

type Props = {
  /** The section is light by default. "dark" applies the kept dark palette. */
  readonly theme?: "light" | "dark";
};

export function JourneyScene({ theme = "light" }: Props) {
  const [step, setStep] = useState(0);
  const sentinels = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sentinels.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how-it-works" className={styles.section} aria-labelledby="journey-title" data-theme={theme}>
      <div className={styles.desktop}>
      <div className={styles.track}>
        <div className={styles.sentinels} aria-hidden="true">
          {steps.map((s, i) => (
            <div key={s.id} data-step={i} ref={(el) => { sentinels.current[i] = el; }} />
          ))}
        </div>

        <GridCanvas>
          <div className={styles.stage}>
            <div className={styles.left}>
              <p className={styles.eyebrow}>{HOME.process.label}</p>
              <h2 id="journey-title" className={styles.heading}>{HOME.process.title}</h2>
              <p className={styles.sub}>{HOME.process.sub}</p>
              <ol className={styles.acc}>
                {steps.map((s, i) => (
                  <li key={s.id} className={`${styles.accItem} ${i === step ? styles.accOn : ""}`}>
                    <div className={styles.accHead}>
                      <span className={styles.accNum}>{s.n}</span>
                      <span className={styles.accLabel}>{s.title}</span>
                    </div>
                    <div className={styles.accBody} aria-hidden={i !== step}>
                      <div className={styles.accInner}>
                        <InlineHtml as="p" html={s.html} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className={styles.right}>
              <LearningJourneyVisual step={step} />
            </div>
          </div>
        </GridCanvas>
      </div>
      </div>

      <div className={styles.mobile}>
        <div className={styles.mHead}>
          <p className={styles.mEyebrow}>{HOME.process.label}</p>
          <h2 className={styles.mHeading}>{HOME.process.title}</h2>
          <p className={styles.mSub}>{HOME.process.sub}</p>
        </div>
        {steps.map((s, i) => (
          <article key={s.id} className={styles.mStep}>
            <p className={styles.mEyebrow}>Step {s.n.replace(".", "")}</p>
            <h3 className={styles.mTitle}>{s.title}</h3>
            <InlineHtml as="p" html={s.html} className={styles.mBody} />
            <div className={styles.mVisual}>
              <StepIllustration index={i} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

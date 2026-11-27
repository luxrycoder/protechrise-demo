"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { GridCanvas } from "./grid-canvas";
import { InlineHtml } from "@/components/inline-html";
import { MotionProvider } from "@/components/motion-provider";
import { HOME } from "@/content/home";
import { LearningJourneyVisual, StepIllustration } from "./learning-journey";
import { JOURNEY_STEPS as steps } from "./journey-steps";
import { useViewportMode } from "./use-viewport-mode";
import styles from "./journey.module.css";

type Props = {
  /** The section is light by default. "dark" applies the kept dark palette. */
  readonly theme?: "light" | "dark";
};

/**
 * The text of both layouts is server-rendered (CSS shows the right one), but the heavy parts (the pinned SVG scene, the
 * canvas grid, the per-step illustrations) mount only for the layout that is actually on screen, after hydration.
 */
export function JourneyScene({ theme = "light" }: Props) {
  const mode = useViewportMode();
  const [step, setStep] = useState(0);
  const sentinels = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (mode !== "desktop") return;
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
  }, [mode]);

  return (
    <MotionProvider>
      <section
        id="how-it-works"
        className={styles.section}
        aria-labelledby={mode === "mobile" ? "journey-title-m" : "journey-title"}
        data-theme={theme}
      >
        {mode !== "mobile" ? (
          <div className={styles.desktop}>
            <div className={styles.track}>
              <div className={styles.sentinels} aria-hidden="true">
                {steps.map((s, i) => (
                  <div key={s.id} data-step={i} ref={(el) => { sentinels.current[i] = el; }} />
                ))}
              </div>

              <GridCanvas enabled={mode === "desktop"}>
                <div className={styles.stage}>
                  <div className={styles.left}>
                    <p className={styles.eyebrow}>{HOME.process.label}</p>
                    <h2 id="journey-title" className={styles.heading}>{HOME.process.title}</h2>
                    <p className={styles.sub}>{HOME.process.sub}</p>
                    {/* Not `inert`: that would also stop mouse users clicking the visible link. */}
                    <ol className={styles.acc} aria-hidden="true">
                      {steps.map((s, i) => (
                        <li key={s.id} className={`${styles.accItem} ${i === step ? styles.accOn : ""}`}>
                          <div className={styles.accHead}>
                            <span className={styles.accNum}>{s.n}</span>
                            <span className={styles.accLabel}>{s.title}</span>
                          </div>
                          <div className={styles.accBody}>
                            <div className={styles.accInner}>
                              <InlineHtml as="p" html={s.html} untabbableLinks />
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <ol className={styles.srList}>
                      {steps.map((s) => (
                        <li key={s.id}>
                          <h3>{s.n} {s.title}</h3>
                          <InlineHtml as="p" html={s.html} />
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className={styles.right}>
                    {mode === "desktop" ? <LearningJourneyVisual step={step} /> : null}
                  </div>
                </div>
              </GridCanvas>
            </div>
          </div>
        ) : null}

        {mode !== "desktop" ? (
          <div className={styles.mobile}>
            <div className={styles.mHead}>
              <p className={styles.mEyebrow}>{HOME.process.label}</p>
              <h2 id="journey-title-m" className={styles.mHeading}>{HOME.process.title}</h2>
              <p className={styles.mSub}>{HOME.process.sub}</p>
            </div>
            {steps.map((s, i) => (
              <article key={s.id} className={styles.mStep}>
                <div className={styles.mVisual}>
                  {mode === "mobile" ? <StepIllustration index={i} /> : null}
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  <p className={styles.mEyebrow}>Step {s.n.replace(".", "")}</p>
                  <h3 className={styles.mTitle}>{s.title}</h3>
                  <InlineHtml as="p" html={s.html} className={styles.mBody} />
                </motion.div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </MotionProvider>
  );
}

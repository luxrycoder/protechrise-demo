"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HeroCopy } from "./hero-copy";
import { INTRO, SPAN, stageAt } from "./timeline";

// three.js only loads when the section is close, and never on the server
const Scene = dynamic(() => import("./scene"), { ssr: false });

const steps = (fee: string) => [
  ["Apply in minutes", "Fill in the application form on your phone and pick your track. No experience needed."],
  ["Pay your acceptance fee", `Pay the ${fee} acceptance/certificate fee by bank transfer to secure your scholarship spot.`],
  ["Check your inbox", "Your payment confirmation and welcome email arrive straight away, with everything you need to start."],
  ["Join live evening classes", "3 months of structured evening sessions with practitioners, 7PM or 8PM WAT. Every session is recorded."],
  ["Quizzes, assignments & a capstone", "Weekly quizzes and assignments keep you on track, and a capstone project proves your skills."],
  ["Graduate with your certificate", "Finish your capstone, earn your certificate, and get career support until you sign your first offer."],
] as const;

/** The live hero and the Process, as
 *  one pinned stage. The hero's headline sits beside a live 3D student holding her
 *  phone; as you scroll she stretches it towards you, it pops out of her hand, the headline hands over to the steps, and
 *  each step comes out of the phone's screen. */
export function LiveHero({ fee, trackCount }: { fee: string; trackCount: number }) {
  const root = useRef<HTMLElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const [near, setNear] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "60% 0px" });
    const run = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting));
    near.observe(el);
    run.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      const t = progress.current * SPAN;
      setStage(stageAt(t));
      // the headline gives way to the steps as the phone leaves her hand
      const fade = (a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
      stick.current?.style.setProperty("--hero", String(1 - fade(1.25, 1.7)));
      stick.current?.style.setProperty("--steps", String(fade(1.8, 2.3)));
      if (stick.current) stick.current.dataset.phase = t < 1.55 ? "hero" : "steps";   // only what shows takes clicks
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      near.disconnect();
      run.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  /** Scrolls to the middle of a step. */
  const go = (i: number) => {
    const el = root.current;
    if (el) scrollTo({ top: el.offsetTop + ((INTRO + i + 0.55) / SPAN) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={root} className="process v2" id="how-it-works" aria-label="Build skills that shape your future, and how it works">
      <div className="pr-stick" ref={stick}>
        {near ? <Scene progress={progress} running={running} fee={fee} events={root} /> : null}
        <div className="pr-copy">
          <div className="pr-hero"><HeroCopy trackCount={trackCount} /></div>
          <div className="pr-proc">
          <header className="sec-head">
            <span className="label label-mint">The Process</span>
            <h2 id="process-title">From Application to <br />Landing Your First Role.</h2>
          </header>
          <ol className="pr-steps">
            {steps(fee).map(([title, text], i) => (
              <li key={title} className={i === stage ? "is-on" : undefined} aria-current={i === stage ? "step" : undefined}>
                <button type="button" onClick={() => go(i)}>
                  <span className="pr-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pr-t">{title}</span>
                </button>
                <div className="pr-d"><p>{text}</p></div>
              </li>
            ))}
          </ol>
          <a className="btn btn-primary" href="/apply">
            Start your application <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          </div>
        </div>
      </div>
    </section>
  );
}

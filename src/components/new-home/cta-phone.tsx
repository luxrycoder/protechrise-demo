"use client";

import { useEffect, useRef } from "react";
import { HOME } from "@/content/home";

const { spots, cohortLabel } = HOME.campaign;

/** The closing call to action: the phone from the Process lands here as you arrive, tips towards your pointer, and
 *  its screen is a real Apply button. */
export function CtaPhone({ fee, isOpen }: { fee: string; isOpen: boolean }) {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tilt = (e: React.PointerEvent) => {
    const p = phone.current;
    if (!p || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = p.getBoundingClientRect();
    p.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 22).toFixed(2)}deg`);
    p.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 14).toFixed(2)}deg`);
  };
  const rest = () => { phone.current?.style.removeProperty("--ry"); phone.current?.style.removeProperty("--rx"); };

  return (
    <section ref={root} className="cp" aria-labelledby="cp-title">
      <div className="wrap cp-grid">
        <div className="cp-copy">
          <span className="label">Next station</span>
          <h2 id="cp-title">Start Your Learning Journey Today</h2>
          <p>Join hundreds of learners building real-world tech skills and growing their careers with confidence.{isOpen ? " Applications are open now." : ""}</p>
          <div className="cp-actions">
            <a className="btn btn-primary btn-lg" href="/apply">
              Apply Now <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <a className="btn btn-ghost btn-lg" href="/sponsor">Become a Sponsor</a>
          </div>
          <p className="mono cp-meta">Scholarship-funded tuition · {Number(spots).toLocaleString("en-US")} spots · {cohortLabel}</p>
        </div>
        <div className="cp-stage" onPointerMove={tilt} onPointerLeave={rest}>
          <span className="cp-shadow" aria-hidden="true" />
          <div className="cp-phone" ref={phone}>
            <div className="cp-screen">
              <span className="cp-island" aria-hidden="true" />
              <span className="cp-status" aria-hidden="true"><span>7:00</span><span>●●● ▮</span></span>
              <span className="cp-brand">
                {/* eslint-disable-next-line @next/next/no-img-element -- the logo mark */}
                <img src="/img/logo.png" alt="" width={22} height={28} /> ProTech Rise
              </span>
              {isOpen ? <span className="cp-chip">Applications are open</span> : null}
              <b className="cp-big">Your first role starts here.</b>
              <span className="cp-small">{cohortLabel} · {fee} acceptance fee</span>
              <a className="cp-apply" href="/apply">Apply now</a>
              <span className="cp-small">Apply in minutes, from your phone</span>
              <span className="cp-home" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

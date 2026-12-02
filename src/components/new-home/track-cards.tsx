"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Track } from "@/content/new-home/types";
import { CODES, STAGES, fmt, safeColor, trackPhoto, two, weekSpan } from "@/lib/new-home/tracks";

type Mode = "rail" | "grid";
const DRIFT = 38;   // px per second for the home rail's glide (the 3D rail moves faster)

/* One track card: a cover with the title; "What you'll learn" slides up a details card with the beginner → expert climb. */
function Card({ t, index, count, open, onToggle, depth }: { t: Track; index: number; count: number; open: boolean; onToggle: () => void; depth: boolean }) {
  const climb = STAGES.map((st, k) => ({ ...st, k, names: t.modules.filter((m, j) => weekSpan(m, j).stage === k).map((m) => m.title) })).filter((s) => s.names.length);
  return (
    <li className={`tc${open ? " is-open" : ""}`} style={{ "--c": safeColor(t.color) } as React.CSSProperties}>
      <article
        className="tc-card"
        aria-labelledby={`tc-${t.slug}`}
        onPointerMove={(e) => {   // a soft light that follows the pointer (and, in 3D, the card tilts towards it)
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
          e.currentTarget.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
          if (depth && e.pointerType === "mouse") {
            e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
          }
        }}
        onPointerLeave={depth ? (e) => { e.currentTarget.style.setProperty("--px", "0"); e.currentTarget.style.setProperty("--py", "0"); } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- cover art sized by CSS */}
        <img className="tc-img" src={trackPhoto(t.slug)} alt="" loading="lazy" width={900} height={1200} />
        <span className="tc-shade" />
        <span className="tc-glow" />
        <div className="tc-top">
          <span className="tc-tag"><i />{t.category || "Track"}</span>
          <span className="tc-code" aria-hidden="true">{CODES[t.slug] ?? t.name.slice(0, 2).toUpperCase()}</span>
        </div>
        <div className="tc-head">
          <span className="tc-idx">{two(index + 1)} / {two(count)}</span>
          <h3 id={`tc-${t.slug}`}>{t.name}</h3>
          {t.blurb ? <p className="tc-blurb">{t.blurb}</p> : null}
          <p className="tc-meta">
            <span>12 weeks</span>
            {t.modules.length ? <span>{t.modules.length} modules</span> : null}
            {fmt(t.applied) ? <span>{fmt(t.applied)} applied</span> : null}
          </p>
        </div>
        <div className="tc-drawer" id={`tcd-${t.slug}`}>
          <div className="tc-dtitle">
            <b>{t.name}</b>
            <span>12 weeks · {t.modules.length} modules · no experience needed</span>
          </div>
          {t.blurb ? <p className="tc-dblurb">{t.blurb}</p> : null}
          <ol className="tc-climb" aria-label="What you learn, from beginner to expert">
            {climb.map((s) => (
              <li key={s.k} data-stage={s.k}>
                <span className="tc-node">{s.k + 1}</span>
                <div>
                  <p className="tc-climb-hd"><b>{s.name}</b><small>{s.weeks}</small></p>
                  <p className="tc-taught">{s.names.join(" · ")}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="tc-actions">
            <Link className="btn btn-ghost" href={`/tracks/${t.slug}`}>Full details</Link>
            <a className="btn btn-primary" href="/apply">Apply →</a>
          </div>
        </div>
        <button className="tc-toggle" type="button" aria-expanded={open} aria-controls={`tcd-${t.slug}`} onClick={onToggle}>
          <span>{open ? "Close" : "What you'll learn"}</span>
          <i />
        </button>
      </article>
    </li>
  );
}

/** The track cards: the home page's gliding rail, the tracks page grid, or a track page's related tracks. With `depth`
 *  (a rail only) they're in 3D: the rail curves (cards turn and step back the further they are from the middle, and on
 *  a phone the middle one comes forward), a card tilts to the pointer with its artwork and title moving apart, and the
 *  cards flip up into place as the rail comes into view. */
export function TrackCards({ tracks, all, mode, filters = true, glide = false, seeAll = false, label, initialFilter = "All", depth = false }: {
  tracks: Track[]; all: Track[]; mode: Mode; filters?: boolean; glide?: boolean; seeAll?: boolean; label: string; initialFilter?: string; depth?: boolean;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const [open, setOpen] = useState<string[]>([]);
  const list = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);

  const cats = useMemo(() => {
    const c = new Map<string, number>();
    tracks.forEach((t) => c.set(t.category, (c.get(t.category) ?? 0) + 1));
    return [...c];
  }, [tracks]);
  const shown = filter === "All" ? tracks : tracks.filter((t) => t.category === filter);

  // how far each card's title rises to clear its details card, and (grid) how wide an open card grows
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      el.querySelectorAll<HTMLElement>(".tc").forEach((li) => {
        const d = li.querySelector<HTMLElement>(".tc-drawer");
        if (d) li.style.setProperty("--dh", `${d.offsetHeight}px`);
      });
      const first = el.querySelector<HTMLElement>(".tc");
      if (mode === "grid" && first) el.style.setProperty("--open-w", `${first.offsetWidth * 2 + 20}px`);
    };
    measure();
    let t = 0;
    const onResize = () => { clearTimeout(t); t = window.setTimeout(measure, 80); };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(measure);
    return () => { window.removeEventListener("resize", onResize); clearTimeout(t); };
  }, [mode, shown]);

  // home rail: a continuous glide that pauses on hover, focus, an open card or the visitor's own scrolling
  useEffect(() => {
    const el = list.current;
    if (!el || !glide || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hovering = false, focused = false, inView = false, holdUntil = 0, lastT = 0, carry = 0, rewinding = 0, raf = 0;
    const hold = () => { holdUntil = Date.now() + 9000; };
    const atEnd = () => el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    const step = (t: number) => {
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
      lastT = t;
      const on = inView && !hovering && !focused && !document.hidden && Date.now() > holdUntil && !el.querySelector(".tc.is-open");
      el.classList.toggle("is-gliding", on);   // snapping would fight the glide
      if (on && Date.now() > rewinding) {
        if (atEnd()) { rewinding = Date.now() + 1400; holdUntil = Date.now() + 2200; el.scrollTo({ left: 0, behavior: "smooth" }); }
        else {
          carry += (depth ? 70 : DRIFT) * dt;   // scrollLeft only takes whole pixels on some screens
          const px = Math.floor(carry);
          if (px) { el.scrollLeft += px; carry -= px; }
        }
      }
      raf = requestAnimationFrame(step);
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") hovering = true; };
    const leave = () => { hovering = false; };
    const fin = () => { focused = true; };
    const fout = () => { focused = false; };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", fin);
    el.addEventListener("focusout", fout);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("wheel", hold, { passive: true });
    const io = new IntersectionObserver((e) => { inView = !!e[0]?.isIntersecting; }, { threshold: 0.35 });
    io.observe(el);
    raf = requestAnimationFrame(step);
    const onHold = () => hold();   // the arrow buttons pause it too (see scrollBy below)
    el.addEventListener("tc:hold", onHold);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", fin); el.removeEventListener("focusout", fout);
      el.removeEventListener("touchstart", hold); el.removeEventListener("wheel", hold); el.removeEventListener("tc:hold", onHold);
    };
  }, [glide, depth]);

  // 3D: curve the rail by each card's distance from its middle, and flip the cards in once it comes into view
  useEffect(() => {
    const el = list.current;
    if (!el || !depth) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const curve = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2, narrow = el.clientWidth < 700;
      el.querySelectorAll<HTMLElement>(":scope > .tc, :scope > .tc-all").forEach((c, i) => {
        c.style.setProperty("--i", String(Math.min(i, 6)));   // for the flip-in, one after another
        const d = Math.max(-1.5, Math.min(1.5, (c.offsetLeft - el.offsetLeft + c.offsetWidth / 2 - mid) / (el.clientWidth / 2)));
        const a = Math.abs(d), front = narrow ? Math.max(0, 1 - a / 0.5) : 0;
        c.style.transform = reduced ? "" : `translateZ(${(-a * (narrow ? 90 : 70) + front * 40).toFixed(1)}px) rotateY(${(-d * (narrow ? 22 : 16)).toFixed(1)}deg)`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(curve); };
    curve();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); io.disconnect(); };
  }, [depth, shown]);

  // arrows: step one card at a time (and pause the glide for a moment)
  function scrollBy(dir: 1 | -1) {
    const el = list.current;
    if (!el) return;
    el.dispatchEvent(new Event("tc:hold"));
    const cards = [...el.querySelectorAll<HTMLElement>(".tc")];
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const x = el.scrollLeft + pad + 4;
    let cur = 0;
    cards.forEach((c, i) => { if (c.offsetLeft - el.offsetLeft <= x) cur = i; });
    const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
    const next = dir > 0 && atEnd ? 0 : (cur + dir + cards.length) % cards.length;
    el.scrollTo({ left: cards[next]!.offsetLeft - el.offsetLeft - pad, behavior: "smooth" });
  }

  const pick = (name: string) => {
    setFilter(name);
    if (mode === "rail") list.current?.scrollTo({ left: 0, behavior: "smooth" });
  };
  const toggle = (slug: string) => setOpen((o) => (o.includes(slug) ? o.filter((s) => s !== slug) : [...o, slug]));

  return (
    <>
      {filters ? (
        <div className={`tcs-bar${mode === "grid" ? " tg-bar" : ""}`}>
          <div className="tcs-filters" role="group" aria-label="Filter tracks by category">
            {[["All", tracks.length] as const, ...cats].map(([name, n]) => (
              <button key={name} className="pill-btn" type="button" aria-pressed={filter === name} onClick={() => pick(name)}>
                {name === "All" ? "All tracks" : name}<small>{n}</small>
              </button>
            ))}
          </div>
          {mode === "rail" ? (
            <div className="tcs-arrows">
              <button type="button" className="tcs-arrow" aria-label="Scroll tracks left" disabled={atStart} onClick={() => scrollBy(-1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" className="tcs-arrow" aria-label="Scroll tracks right" onClick={() => scrollBy(1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">Showing {shown.length} of {tracks.length} tracks</p>
      <ul className={`tcs tcs-${mode}${depth ? " tcs-depth" : ""}`} aria-label={label} ref={list} onScroll={(e) => setAtStart(e.currentTarget.scrollLeft < 8)}>
        {shown.map((t) => (
          <Card key={t.slug} t={t} index={all.indexOf(t)} count={all.length} open={open.includes(t.slug)} onToggle={() => toggle(t.slug)} depth={depth} />
        ))}
        {seeAll ? (
          <Link className="tc-all" href="/tracks">
            <span>The full catalogue</span>
            <b>See all {all.length} tracks</b>
            <i aria-hidden="true">→</i>
          </Link>
        ) : null}
      </ul>
    </>
  );
}

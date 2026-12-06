"use client";

import { useEffect, useRef } from "react";
import type { Testimonial } from "@/content/new-home/types";
import { initials, platformOf, trackOfPost } from "@/lib/new-home/tracks";

/** Student stories on a curved wall: the real posts slide by on their own (drag to move them); each card bends away
 *  in 3D the further it is from the middle, and the one in the middle comes forward. With `pop`, the wall slows as a
 *  card reaches the middle and that card pops out towards you (larger, with a deeper shadow) while you read it. */
export function StoryWall({ items, pop = false }: { items: Testimonial[]; pop?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const list = items.length < 6 ? [...items, ...items] : items;   // enough to fill a wide screen

  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...tr.children] as HTMLElement[];
    let hot = -1, raf = 0, x = 0, width = 0, held = false, drag: null | { px: number; x: number } = null, last = performance.now();
    const lift = cards.map(() => 0);   // 0..1: how far each card has popped up under the pointer
    const measure = () => { width = tr.scrollWidth / 2; };   // the list is there twice, so it can loop
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const mid = tr.parentElement!.clientWidth / 2;
      const ds = cards.map((c) => (c.offsetLeft + c.offsetWidth / 2 + x - mid) / mid);   // -1 left edge … 1 right edge
      // with pop, it eases almost to a stop while a card is in the middle, so it can be read
      const near = Math.min(...ds.map(Math.abs));
      const speed = pop ? 80 * (0.3 + 0.7 * Math.min(1, near / 0.14)) : 38;
      if (!held && !drag && !reduced) x -= dt * speed;
      if (x < -width) x += width;
      if (x > 0) x -= width;
      tr.style.transform = `translateX(${x.toFixed(1)}px)`;
      cards.forEach((c, i) => {
        lift[i] = lift[i]! + ((i === hot ? 1 : 0) - lift[i]!) * Math.min(1, dt * 9);
        const k = Math.max(-1.4, Math.min(1.4, ds[i]!)) * (1 - 0.92 * lift[i]!);   // a hovered card squares up to you
        const front = pop ? Math.max(lift[i]!, Math.max(0, 1 - Math.abs(k) / 0.3) ** 2) : Math.abs(k) < 0.25 ? 1 : 0;   // 1 right in the middle
        c.style.transform = `translateZ(${(-Math.abs(k) * 160 + front * (pop ? Math.min(55, mid * 0.18) : 40)).toFixed(1)}px) rotateY(${(-k * 32).toFixed(1)}deg)` +
          (pop ? ` translateY(${(-front * 4).toFixed(1)}px) scale(${(1 + front * 0.025).toFixed(3)})` : "");
        c.style.opacity = String(Math.max(0.25, 1 - Math.abs(k) * 0.45));
        if (pop) c.style.setProperty("--pop", front.toFixed(3));
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const vp = tr.parentElement!;
    const enter = () => { held = true; }, leave = () => { held = false; hot = -1; };
    const over = (e: PointerEvent) => { const c = (e.target as HTMLElement).closest(".sw-card"); hot = c ? cards.indexOf(c as HTMLElement) : -1; };
    const down = (e: PointerEvent) => { drag = { px: e.clientX, x }; };
    const move = (e: PointerEvent) => { if (drag) x = drag.x + (e.clientX - drag.px); };
    const up = () => { drag = null; };
    vp.addEventListener("pointerenter", enter);
    vp.addEventListener("pointerleave", leave);
    vp.addEventListener("pointermove", over);
    vp.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      vp.removeEventListener("pointerenter", enter);
      vp.removeEventListener("pointerleave", leave);
      vp.removeEventListener("pointermove", over);
      vp.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
    };
  }, [pop]);

  const card = (t: Testimonial, i: number, hidden: boolean) => (
    <article key={`${hidden ? "b" : "a"}${i}`} className="sw-card" data-track={trackOfPost(t)} aria-hidden={hidden || undefined}>
      <blockquote>“{t.quote}”</blockquote>
      <footer>
        <span className="sw-ava" aria-hidden="true">{initials(t.name)}</span>
        <span><b>{t.name}</b><small>{t.role}</small></span>
      </footer>
      <a href={t.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined}>View on {platformOf(t.url)} ↗</a>
    </article>
  );

  return (
    <div className={`sw${pop ? " sw-pop" : ""}`} aria-label="Student stories">
      <div className="sw-view">
        <div className="sw-track" ref={track}>
          {list.map((t, i) => card(t, i, false))}
          {list.map((t, i) => card(t, i, true))}
        </div>
      </div>
    </div>
  );
}

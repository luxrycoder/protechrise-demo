"use client";

import { useEffect, useRef } from "react";
import styles from "./journey.module.css";

const GAP = 38;
const STEP = 10;
const RADIUS = 150;
const PUSH = 26;
const FALLBACK_STROKE = "rgba(128,128,128,.12)";

/** Square grid that bends away from the pointer. Draws only while the pointer is near or the grid is still settling. */
export function GridCanvas({ children, enabled = true }: { children: React.ReactNode; enabled?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const el = host.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let stroke = "";
    const target = { x: -9999, y: -9999, on: 0 };
    const cur = { x: -9999, y: -9999, on: 0 };

    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const warp = (x: number, y: number): [number, number] => {
      const dx = x - cur.x;
      const dy = y - cur.y;
      const d = Math.hypot(dx, dy);
      if (d >= RADIUS || d === 0) return [x, y];
      const f = (1 - d / RADIUS) ** 2 * PUSH * cur.on;
      return [x + (dx / d) * f, y + (dy / d) * f];
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = GAP / 2; x < w; x += GAP) {
        for (let y = 0; y <= h; y += STEP) {
          const [px, py] = warp(x, y);
          if (y === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = 0; x <= w; x += STEP) {
          const [px, py] = warp(x, y);
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    };

    const tick = () => {
      cur.x += (target.x - cur.x) * 0.18;
      cur.y += (target.y - cur.y) * 0.18;
      cur.on += (target.on - cur.on) * 0.12;
      draw();
      raf = cur.on > 0.01 || target.on ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const move = (e: PointerEvent) => {
      if (still) return;
      const r = el.getBoundingClientRect();
      if (cur.on < 0.02) {
        cur.x = e.clientX - r.left;
        cur.y = e.clientY - r.top;
      }
      target.x = e.clientX - r.left;
      target.y = e.clientY - r.top;
      target.on = 1;
      kick();
    };
    const leave = () => {
      target.on = 0;
      kick();
    };

    const readStroke = () => {
      stroke = getComputedStyle(cv).getPropertyValue("--j-grid") || FALLBACK_STROKE;
    };

    readStroke();
    size();
    draw();
    let stopDpr: (() => void) | null = null;
    const watchDpr = () => {
      stopDpr?.();
      const dpr = window.devicePixelRatio || 1;
      const mq = window.matchMedia(`(resolution: ${dpr}dppx)`);
      const onChange = () => {
        size();
        draw();
        watchDpr();
      };
      mq.addEventListener("change", onChange);
      stopDpr = () => mq.removeEventListener("change", onChange);
    };
    watchDpr();
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(el);
    const redraw = () => {
      readStroke();
      draw();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    const mo = new MutationObserver(redraw);
    const sec = el.closest("section");
    if (sec) mo.observe(sec, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      stopDpr?.();
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [enabled]);

  return (
    <div className={styles.gridHost} ref={host}>
      <canvas ref={canvas} className={styles.gridCanvas} aria-hidden="true" />
      {children}
    </div>
  );
}

"use client";

import { motion, type Variants } from "framer-motion";
import styles from "./journey.module.css";
import { C30, P, pts } from "./iso";

export const CX = 400;
export const CY = 600;
export const F = (n: number) => n.toFixed(1);

export const leftFace = (x0: number, y: number, cy: number) => `matrix(${C30} 0.5 0 -1 ${F(CX + (x0 - y) * C30)} ${F(cy + (x0 + y) * 0.5)})`;
export const mapL = (x0: number, y: number, cy: number) => (u: number, v: number): [number, number] => [CX + (x0 - y) * C30 + C30 * u, cy + (x0 + y) * 0.5 + 0.5 * u - v];
export const poly = (m: (u: number, v: number) => [number, number], u: number, v: number, w: number, h: number) =>
  [m(u, v), m(u + w, v), m(u + w, v + h), m(u, v + h)].map((p) => `${F(p[0])},${F(p[1])}`).join(" ");
export const flat = (cy: number) => `matrix(${C30} 0.5 ${-C30} 0.5 ${CX} ${cy})`;

/** Phase A: outlines draw themselves. Exit: they reverse-draw after the parts have scattered. */
export const outline: Variants = {
  hidden: { pathLength: 0, fillOpacity: 0, transition: { pathLength: { duration: 0.4, delay: 0.2, ease: "easeIn" }, fillOpacity: { duration: 0.2 } } },
  visible: { pathLength: 1, fillOpacity: 1, transition: { pathLength: { duration: 0.6, ease: "easeOut" }, fillOpacity: { duration: 0.3, delay: 0.45 } } },
};

/** Phase B: parts drop in with a spring, staggered by `custom`. Exit: they scatter upward first. */
export const part: Variants = {
  hidden: (i: number = 0) => ({ y: -30, opacity: 0, transition: { duration: 0.25, delay: i * 0.03 } }),
  visible: (i: number = 0) => ({ y: 0, opacity: 1, transition: { type: "spring", stiffness: 240, damping: 18, delay: 0.6 + i * 0.09 } }),
};

/** The whole object fades and scales down only once everything inside has left. */
export const container: Variants = {
  hidden: { opacity: 0, scale: 0.96, transition: { duration: 0.3, delay: 0.55 } },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.15 } },
};

export function Part({ i, children }: { i: number; children: React.ReactNode }) {
  return <motion.g variants={part} custom={i}>{children}</motion.g>;
}

export function BoxM({ x, y, w, d, h, cx, cy, z = 0 }: { x: number; y: number; w: number; d: number; h: number; cx: number; cy: number; z?: number }) {
  const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const l = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
  const r = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
  return (
    <g>
      <motion.polygon variants={outline} className={styles.boxL} points={pts(l, cx, cy)} />
      <motion.polygon variants={outline} className={styles.boxR} points={pts(r, cx, cy)} />
      <motion.polygon variants={outline} className={styles.boxT} points={pts(t, cx, cy)} />
    </g>
  );
}

export function Base({ cy, w = 150, d = 120 }: { cy: number; w?: number; d?: number }) {
  const screws = [[-w + 14, -d + 14], [w - 14, -d + 14], [w - 14, d - 14], [-w + 14, d - 14]] as const;
  return (
    <g>
      <ellipse className={styles.jShadow} cx={CX} cy={cy + 34} rx={w * 1.25} ry={w * 0.6} />
      <BoxM x={-w} y={-d} w={w * 2} d={d * 2} h={14} cx={CX} cy={cy} />
      <motion.g variants={part} custom={0}>
        <g transform={flat(cy - 14)}>
          <rect className={styles.jGroove} x={-w + 8} y={-d + 8} width={w * 2 - 16} height={d * 2 - 16} rx={6} />
          {screws.map(([x, y], i) => <circle key={i} className={styles.jScrew} cx={x} cy={y} r={2.6} />)}
        </g>
      </motion.g>
    </g>
  );
}

/** Desktop: driven by the scroll step (`active`). Mobile (`inView`): assembles once when it scrolls into view and stays. */
export function Obj({ active, inView, children }: { active?: boolean; inView?: boolean; children: React.ReactNode }) {
  if (inView) {
    return (
      <motion.g className={`${styles.jObj} ${styles.jOn}`} variants={container} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.35 }} style={{ pointerEvents: "none" }}>
        {children}
      </motion.g>
    );
  }
  return (
    <motion.g className={`${styles.jObj} ${active ? styles.jOn : ""}`} variants={container} initial="hidden" animate={active ? "visible" : "hidden"} style={{ pointerEvents: "none" }}>
      {children}
    </motion.g>
  );
}



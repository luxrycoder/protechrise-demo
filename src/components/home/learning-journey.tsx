"use client";

import { motion, type Variants } from "framer-motion";
import styles from "./journey.module.css";
import { C30, P, pts } from "./iso";

const CX = 400;
const CY = 600;
const F = (n: number) => n.toFixed(1);

const leftFace = (x0: number, y: number, cy: number) => `matrix(${C30} 0.5 0 -1 ${F(CX + (x0 - y) * C30)} ${F(cy + (x0 + y) * 0.5)})`;
const rightFace = (x: number, yEnd: number, cy: number) => `matrix(${C30} -0.5 0 -1 ${F(CX + (x - yEnd) * C30)} ${F(cy + (x + yEnd) * 0.5)})`;
const mapL = (x0: number, y: number, cy: number) => (u: number, v: number): [number, number] => [CX + (x0 - y) * C30 + C30 * u, cy + (x0 + y) * 0.5 + 0.5 * u - v];
const mapR = (x: number, yEnd: number, cy: number) => (u: number, v: number): [number, number] => [CX + (x - yEnd) * C30 + C30 * u, cy + (x + yEnd) * 0.5 - 0.5 * u - v];
const poly = (m: (u: number, v: number) => [number, number], u: number, v: number, w: number, h: number) =>
  [m(u, v), m(u + w, v), m(u + w, v + h), m(u, v + h)].map((p) => `${F(p[0])},${F(p[1])}`).join(" ");
const flat = (cy: number) => `matrix(${C30} 0.5 ${-C30} 0.5 ${CX} ${cy})`;

/** Phase A: outlines draw themselves. Exit: they reverse-draw after the parts have scattered. */
const outline: Variants = {
  hidden: { pathLength: 0, fillOpacity: 0, transition: { pathLength: { duration: 0.4, delay: 0.2, ease: "easeIn" }, fillOpacity: { duration: 0.2 } } },
  visible: { pathLength: 1, fillOpacity: 1, transition: { pathLength: { duration: 0.6, ease: "easeOut" }, fillOpacity: { duration: 0.3, delay: 0.45 } } },
};

/** Phase B: parts drop in with a spring, staggered by `custom`. Exit: they scatter upward first. */
const part: Variants = {
  hidden: (i: number = 0) => ({ y: -30, opacity: 0, transition: { duration: 0.25, delay: i * 0.03 } }),
  visible: (i: number = 0) => ({ y: 0, opacity: 1, transition: { type: "spring", stiffness: 240, damping: 18, delay: 0.6 + i * 0.09 } }),
};

/** The whole object fades and scales down only once everything inside has left. */
const container: Variants = {
  hidden: { opacity: 0, scale: 0.96, transition: { duration: 0.3, delay: 0.55 } },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.15 } },
};

function Part({ i, children }: { i: number; children: React.ReactNode }) {
  return <motion.g variants={part} custom={i}>{children}</motion.g>;
}

function BoxM({ x, y, w, d, h, cx, cy, z = 0 }: { x: number; y: number; w: number; d: number; h: number; cx: number; cy: number; z?: number }) {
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

function Base({ cy, w = 150, d = 120 }: { cy: number; w?: number; d?: number }) {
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

const CODE: ReadonlyArray<readonly [number, number, string]> = [
  [0, 70, "tag"], [14, 96, "attr"], [14, 58, "text"], [28, 120, "attr"], [28, 80, "text"],
  [14, 44, "tag"], [0, 60, "tag"], [0, 84, "css"], [14, 104, "attr"], [14, 70, "css"], [0, 30, "css"],
];

/** Desktop: driven by the scroll step (`active`). Mobile (`inView`): assembles once when it scrolls into view and stays. */
function Obj({ active, inView, children }: { active?: boolean; inView?: boolean; children: React.ReactNode }) {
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

function Editor({ active, inView }: { active?: boolean; inView?: boolean }) {
  const cy = CY;
  return (
    <Obj active={active} inView={inView}>
      <Base cy={cy} />
      <BoxM x={-110} y={-10} w={220} d={12} h={190} cx={CX} cy={cy} z={14} />
      <motion.polygon variants={outline} className={styles.jScreen} points={poly(mapL(-110, 2, cy - 14), 6, 8, 208, 176)} />
      <Part i={1}>
        <g transform={leftFace(-110, 2, cy - 14)}>
          <rect className={styles.jBar} x={6} y={168} width={208} height={16} rx={4} />
          {[0, 1, 2].map((i) => <circle key={i} className={styles.jDot} data-i={i} cx={18 + i * 11} cy={176} r={2.8} />)}
          <text className={styles.jMono} x={150} y={-172} transform="scale(1 -1)">index.html</text>
        </g>
      </Part>
      {CODE.map(([ind, w, kind], i) => (
        <Part key={i} i={2 + i * 0.5}>
          <g transform={leftFace(-110, 2, cy - 14)}>
            <text className={styles.jLn} x={14} y={-(150 - i * 13) + 3} transform="scale(1 -1)">{i + 1}</text>
            <rect className={styles[`jCode_${kind}`]} x={32 + ind} y={146 - i * 13} width={w} height={5} rx={2.5} />
          </g>
        </Part>
      ))}
      <Part i={8}>
        <g transform={leftFace(-110, 2, cy - 14)}>
          <rect className={styles.jCursor} x={32} y={146 - 11 * 13} width={4} height={8} />
          <rect className={styles.jTerm} x={6} y={8} width={208} height={26} rx={4} />
          <text className={styles.jMono} x={14} y={-17} transform="scale(1 -1)">$ ready to learn  ✓</text>
        </g>
      </Part>
      <Part i={9}>
        <g transform={flat(cy - 14)}>
          {[0, 1, 2].map((r) => Array.from({ length: 9 }, (_, c) => (
            <rect key={`${r}-${c}`} className={styles.jKey} x={-96 + c * 22} y={52 + r * 14} width={18} height={10} rx={2} />
          )))}
        </g>
      </Part>
    </Obj>
  );
}

function Browser({ active, inView }: { active?: boolean; inView?: boolean }) {
  const cy = CY;
  const face = rightFace(2, 120, cy - 14);
  return (
    <Obj active={active} inView={inView}>
      <Base cy={cy} />
      <BoxM x={-10} y={-120} w={12} d={240} h={190} cx={CX} cy={cy} z={14} />
      <motion.polygon variants={outline} className={styles.jScreen} points={poly(mapR(2, 120, cy - 14), 6, 8, 228, 176)} />
      <Part i={1}>
        <g transform={face}>
          <rect className={styles.jBar} x={6} y={168} width={228} height={16} rx={4} />
          {[0, 1, 2].map((i) => <circle key={i} className={styles.jDot} data-i={i} cx={18 + i * 11} cy={176} r={2.8} />)}
          <rect className={styles.jWire} x={60} y={171} width={120} height={10} rx={5} />
        </g>
      </Part>
      <Part i={2}>
        <g transform={face}>
          <rect className={styles.jWire} x={16} y={146} width={206} height={12} rx={3} />
          {[0, 1, 2, 3].map((i) => <rect key={i} className={styles.jCode_text} x={24 + i * 44} y={150} width={28} height={4} rx={2} />)}
        </g>
      </Part>
      <Part i={3}>
        <g transform={face}>
          <rect className={styles.jWire} x={16} y={78} width={206} height={56} rx={4} />
          <line className={styles.jWireLine} x1={16} y1={78} x2={222} y2={134} />
          <line className={styles.jWireLine} x1={222} y1={78} x2={16} y2={134} />
          <rect className={styles.jCode_tag} x={30} y={112} width={70} height={6} rx={3} />
          <rect className={styles.jCode_text} x={30} y={100} width={96} height={4} rx={2} />
          <rect className={styles.jBtn} x={30} y={86} width={36} height={9} rx={4.5} />
        </g>
      </Part>
      {[0, 1, 2].map((i) => (
        <Part key={i} i={4 + i}>
          <g transform={face}>
            <rect className={styles.jWire} x={16 + i * 70} y={20} width={64} height={50} rx={4} />
            <rect className={styles.jCode_attr} x={24 + i * 70} y={54} width={36} height={4} rx={2} />
            <rect className={styles.jCode_text} x={24 + i * 70} y={44} width={48} height={4} rx={2} />
            <circle className={styles.jDot} data-i={0} cx={30 + i * 70} cy={30} r={5} />
          </g>
        </Part>
      ))}
    </Obj>
  );
}

function Server({ active, inView }: { active?: boolean; inView?: boolean }) {
  const cy = CY + 30;
  return (
    <Obj active={active} inView={inView}>
      <Base cy={cy} w={120} d={90} />
      {[14, 52, 90].map((z, k) => (
        <g key={z}>
          <BoxM x={-90} y={-60} w={180} d={120} h={34} cx={CX} cy={cy} z={z} />
          <Part i={1 + k}>
            <g transform={leftFace(-90, 60, cy - z)}>
              <rect className={styles.jBay} x={8} y={6} width={100} height={22} rx={3} />
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={styles.jVent} x={14 + i * 18} y={11} width={12} height={2} />)}
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={styles.jVent} x={14 + i * 18} y={17} width={12} height={2} />)}
              <circle className={styles.jLed} cx={128} cy={17} r={3} style={{ animationDelay: `${k * 0.4}s` }} />
              <circle className={styles.jLedDim} cx={142} cy={17} r={3} />
              <rect className={styles.jBar} x={154} y={10} width={12} height={14} rx={2} />
            </g>
          </Part>
        </g>
      ))}
      <Part i={6}>
        <g transform={`translate(${CX} ${cy - 230})`}>
          <g className={styles.jSeal}>
            <path className={styles.jRibbon} d="M-16 30 L-26 74 L-8 62 L0 78 L4 34 Z" />
            <path className={styles.jRibbon} d="M16 30 L26 74 L8 62 L0 78 L-4 34 Z" />
            <circle className={styles.jSealOuter} r={46} />
            <circle className={styles.jSealRing} r={37} />
            <path className={styles.jCheck} d="M-17 2 L-5 15 L19 -13" />
          </g>
        </g>
      </Part>
    </Obj>
  );
}

export function LearningJourneyVisual({ step }: { step: number }) {
  return (
    <svg viewBox="80 200 640 688" className={styles.svg} role="img" aria-label={`Learning journey illustration. Step ${step + 1} of 3.`}>
      <Editor active={step === 0} />
      <Browser active={step === 1} />
      <Server active={step === 2} />
    </svg>
  );
}

const STEP_OBJECTS = [Editor, Browser, Server] as const;

/** One step's illustration for the stacked mobile layout. */
export function StepIllustration({ index }: { index: number }) {
  const Piece = STEP_OBJECTS[index];
  if (!Piece) return null;
  return (
    <svg viewBox="80 200 640 688" className={styles.mSvg} role="img" aria-label={`Illustration for step ${index + 1} of 3.`}>
      <Piece inView />
    </svg>
  );
}

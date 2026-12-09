"use client";

import { motion } from "framer-motion";
import styles from "./journey.module.css";
import { Base, BoxM, CX, CY, Obj, Part, leftFace, mapL, outline, poly } from "./iso-parts";

type ObjProps = { active?: boolean; inView?: boolean };

/** A scalloped stamp edge: `n` points alternating between two radii. */
const scallop = (n: number, r1: number, r2: number) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n;
    const r = i % 2 ? r2 : r1;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ") + " Z";

const STAMP_EDGE = scallop(16, 33, 29);
const CHECK_ROWS = [
  { text: 92, sub: 58 },
  { text: 74, sub: 46 },
  { text: 100, sub: 64 },
] as const;

/**
 * Step 1, Apply for a Scholarship: a clipboard holding an application and a certificate-style
 * approval stamp with a green check. All colours come from the section's CSS variables, so it
 * follows the light/dark theme.
 */
export function Clipboard({ active, inView }: ObjProps) {
  const cy = CY;
  const face = leftFace(-95, 2, cy - 14);
  const paper = mapL(-95, 2, cy - 14);
  return (
    <Obj active={active} inView={inView}>
      <Base cy={cy} w={130} d={100} />

      {/* Board, paper and the metal clip with its rivets */}
      <BoxM x={-95} y={-10} w={190} d={12} h={200} cx={CX} cy={cy} z={14} />
      <motion.polygon variants={outline} className={styles.jPaper} points={poly(paper, 14, 14, 162, 158)} />
      <motion.polygon variants={outline} className={styles.jPaperFold} points={`${paper(176, 172).join(",")} ${paper(176, 152).join(",")} ${paper(156, 172).join(",")}`} />
      <BoxM x={-32} y={-14} w={64} d={22} h={20} cx={CX} cy={cy} z={196} />

      {/* A pen resting on the slab */}
      <BoxM x={-10} y={58} w={78} d={7} h={7} cx={CX} cy={cy} z={14} />
      <BoxM x={52} y={58} w={16} d={7} h={7} cx={CX} cy={cy} z={14} />

      <Part i={1}>
        <g transform={face}>
          <circle className={styles.jScrew} cx={80} cy={205} r={3.4} style={{ fill: "var(--j-top)" }} />
          <circle className={styles.jScrew} cx={110} cy={205} r={3.4} style={{ fill: "var(--j-top)" }} />
          <rect className={styles.jCertBorder} x={22} y={22} width={146} height={142} rx={4} />
          <rect className={styles.jCode_tag} x={34} y={148} width={96} height={7} rx={3.5} />
          <rect className={styles.jCode_text} x={34} y={137} width={62} height={4} rx={2} />
        </g>
      </Part>

      {CHECK_ROWS.map((row, i) => {
        const v = 112 - i * 26;
        return (
          <Part key={i} i={2 + i}>
            <g transform={face}>
              <rect className={styles.jWire} x={34} y={v} width={14} height={14} rx={3} />
              <path className={styles.jCheckSmall} d={`M37 ${v + 7} L41 ${v + 3} L46 ${v + 11}`} />
              <rect className={styles.jCode_attr} x={58} y={v + 7} width={row.text} height={4} rx={2} />
              <rect className={styles.jCode_text} x={58} y={v - 1} width={row.sub} height={3} rx={1.5} />
            </g>
          </Part>
        );
      })}

      <Part i={5.5}>
        <g transform={face}>
          <path className={styles.jSign} d="M34 38 c10 14 14 -12 24 0 s12 10 22 -3 s10 6 16 2" />
          <rect className={styles.jCode_text} x={34} y={28} width={84} height={2.5} rx={1.2} />
          <circle className={styles.jCertDot} cx={30} cy={156} r={2} />
          <circle className={styles.jCertDot} cx={160} cy={156} r={2} />
          <circle className={styles.jCertDot} cx={30} cy={30} r={2} />
        </g>
      </Part>

      <Part i={7}>
        <g transform={face}>
          <g transform="translate(138 54) rotate(-14)">
            <path className={styles.jRibbon} d="M-10 -22 L-18 -52 L-5 -44 L2 -56 L5 -26 Z" />
            <path className={styles.jRibbon} d="M10 -22 L18 -52 L5 -44 L-2 -56 L-5 -26 Z" />
            <path className={styles.jScallop} d={STAMP_EDGE} />
            <circle className={styles.jSealOuter} r={25} />
            <circle className={styles.jSealRing} r={19} />
            <path className={styles.jCheck} d="M-10 1 L-3 -7 L11 9" />
          </g>
        </g>
      </Part>

    </Obj>
  );
}

/** Standalone SVG: the clipboard on its own, assembling once when it scrolls into view. */
export function ClipboardIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="80 200 640 688" className={className} role="img" aria-label="A clipboard with an application and a green approval stamp">
      <Clipboard inView />
    </svg>
  );
}

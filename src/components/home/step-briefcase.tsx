"use client";

import { motion } from "framer-motion";
import styles from "./journey.module.css";
import { Base, BoxM, CX, CY, F, Obj, Part, leftFace, outline } from "./iso-parts";
import { P } from "./iso";

type ObjProps = { active?: boolean; inView?: boolean };

/**
 * Step 4, Get Career Support: a briefcase with a signed contract rising out of it and a handshake
 * badge above, for the job offer. Colours come from the section's CSS variables.
 */
export function Briefcase({ active, inView }: ObjProps) {
  const cy = CY + 20;
  const body = leftFace(-100, 60, cy - 14);
  const paper = leftFace(-62, -27, cy - 94);
  const h = [P(-30, 34, 94), P(-30, 34, 116), P(30, 34, 116), P(30, 34, 94)];
  return (
    <Obj active={active} inView={inView}>
      <Base cy={cy} w={130} d={100} />
      <BoxM x={-100} y={-60} w={200} d={120} h={80} cx={CX} cy={cy} z={14} />

      {/* The contract rising out of the case */}
      <BoxM x={-62} y={-30} w={124} d={3} h={104} cx={CX} cy={cy} z={90} />
      <Part i={2}>
        <g transform={paper}>
          <rect className={styles.jCertBorder} x={8} y={8} width={108} height={90} rx={3} />
          <rect className={styles.jCode_tag} x={18} y={80} width={62} height={6} rx={3} />
          <rect className={styles.jCode_text} x={18} y={69} width={88} height={3.5} rx={1.7} />
          <rect className={styles.jCode_text} x={18} y={60} width={76} height={3.5} rx={1.7} />
          <rect className={styles.jCode_text} x={18} y={51} width={84} height={3.5} rx={1.7} />
          <path className={styles.jSign} d="M20 28 c8 12 12 -10 20 0 s10 8 18 -2 s8 5 14 1" />
          <rect className={styles.jCode_text} x={18} y={20} width={64} height={2.5} rx={1.2} />
          <g transform="translate(94 32)">
            <circle className={styles.jSealOuter} r={13} />
            <path className={styles.jCheck} d="M-6 0 L-2 -5 L7 6" style={{ strokeWidth: 3.4 }} />
          </g>
        </g>
      </Part>

      {/* Case details: lid seam, latches, corner guards, handle */}
      <motion.path
        variants={outline}
        className={styles.jHandle}
        d={`M${F(CX + h[0]![0])} ${F(cy + h[0]![1])} L${F(CX + h[1]![0])} ${F(cy + h[1]![1])} L${F(CX + h[2]![0])} ${F(cy + h[2]![1])} L${F(CX + h[3]![0])} ${F(cy + h[3]![1])}`}
      />
      <Part i={1}>
        <g transform={body}>
          <rect className={styles.jBar} x={0} y={52} width={200} height={6} />
          <rect className={styles.jGroove} x={8} y={8} width={184} height={38} rx={6} />
        </g>
      </Part>
      <Part i={3}>
        <g transform={body}>
          {[44, 136].map((u) => (
            <g key={u}>
              <rect className={styles.jBtn} x={u} y={40} width={20} height={20} rx={4} />
              <circle className={styles.jScrew} cx={u + 10} cy={50} r={2.6} style={{ fill: "var(--j-top)" }} />
            </g>
          ))}
          {[[6, 70], [194, 70], [6, 4], [194, 4]].map(([x, y], i) => <circle key={i} className={styles.jScrew} cx={x} cy={y} r={2.6} />)}
        </g>
      </Part>

      {/* Handshake badge */}
      <Part i={5}>
        <g transform={`translate(${CX} ${cy - 282})`}>
          <g className={styles.jSeal}>
            {[-1, 0, 1].map((k) => (
              <line key={k} className={styles.jSpark} x1={k * 34} y1={-62} x2={k * 44} y2={-76} />
            ))}
            <circle className={styles.jSealOuter} r={52} />
            <circle className={styles.jSealRing} r={44} />
            <rect className={styles.jCuff} x={-42} y={-10} width={14} height={28} rx={3} />
            <rect className={styles.jCuff} x={28} y={-10} width={14} height={28} rx={3} />
            <path className={styles.jHandB} d="M28 -7 L8 -14 L-8 -6 L-19 1 L-7 13 L6 8 L28 13 Z" />
            <path className={styles.jHandA} d="M-28 -7 L-6 -14 L8 -7 L20 4 L9 15 L-4 11 L-28 13 Z" />
            <path className={styles.jFinger} d="M-3 2 L3 10 M3 -1 L9 7 M9 -2 L15 5" />
          </g>
        </g>
      </Part>
    </Obj>
  );
}

/** Standalone SVG: the briefcase on its own, assembling once when it scrolls into view. */
export function BriefcaseIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="80 200 640 688" className={className} role="img" aria-label="A briefcase with a signed contract rising out of it and a handshake badge above">
      <Briefcase inView />
    </svg>
  );
}

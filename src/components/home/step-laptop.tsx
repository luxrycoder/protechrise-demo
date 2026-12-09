"use client";

import { motion } from "framer-motion";
import styles from "./journey.module.css";
import { BoxM, CX, CY, Obj, Part, flat, leftFace, mapL, outline, poly } from "./iso-parts";
import { P } from "./iso";

type ObjProps = { active?: boolean; inView?: boolean };

const MIC = "M0 -9 a4.5 4.5 0 0 1 4.5 4.5 v6 a4.5 4.5 0 0 1 -9 0 v-6 a4.5 4.5 0 0 1 4.5 -4.5 z M-8 2 a8 8 0 0 0 16 0 M0 10 v5";
const TILES = [
  { v: 110, tone: 0 },
  { v: 72, tone: 1 },
  { v: 34, tone: 0 },
] as const;

/**
 * Step 2, Live Evening Classes: a laptop whose screen is a live video call: a presenter feed with a
 * LIVE badge, three participant tiles and a control bar with play, microphone, camera and leave.
 * A desk microphone stands beside the keyboard. Colours come from the section's CSS variables.
 */
export function Laptop({ active, inView }: ObjProps) {
  const cy = CY + 10;
  const face = leftFace(-125, -82, cy - 10);
  const mic = P(81, 31, 50);
  return (
    <Obj active={active} inView={inView}>
      <ellipse className={styles.jShadow} cx={CX} cy={cy + 34} rx={190} ry={96} />
      <BoxM x={-130} y={-90} w={260} d={180} h={10} cx={CX} cy={cy} />
      <BoxM x={-125} y={-90} w={250} d={8} h={170} cx={CX} cy={cy} z={10} />
      <motion.polygon variants={outline} className={styles.jScreen} points={poly(mapL(-125, -82, cy - 10), 8, 8, 234, 154)} />

      {/* Window chrome */}
      <Part i={1}>
        <g transform={face}>
          <rect className={styles.jBar} x={8} y={146} width={234} height={16} rx={4} />
          {[0, 1, 2].map((i) => <circle key={i} className={styles.jDot} data-i={i} cx={20 + i * 11} cy={154} r={2.8} />)}
          <rect className={styles.jCode_text} x={88} y={152} width={74} height={4} rx={2} />
          <rect className={styles.jLivePill} x={196} y={149} width={38} height={10} rx={5} />
          <circle className={styles.jLiveDot} cx={204} cy={154} r={2.4} />
          <rect className={styles.jLiveText} x={210} y={152.5} width={18} height={3.6} rx={1.8} />
        </g>
      </Part>

      {/* Main video feed: a presenter and a slide */}
      <Part i={2}>
        <g transform={face}>
          <rect className={styles.jFeed} x={14} y={44} width={158} height={96} rx={6} />
          <rect className={styles.jWire} x={96} y={60} width={64} height={46} rx={4} />
          <rect className={styles.jCode_tag} x={104} y={94} width={34} height={4} rx={2} />
          <rect className={styles.jCode_text} x={104} y={84} width={46} height={3} rx={1.5} />
          <rect className={styles.jCode_attr} x={104} y={74} width={26} height={3} rx={1.5} />
          <circle className={styles.jDot} data-i={0} cx={56} cy={104} r={13} />
          <path className={styles.jBodyDome} d="M30 70 a26 22 0 0 0 52 0 z" />
          <circle className={styles.jLiveDot2} cx={26} cy={128} r={3} />
          <rect className={styles.jCode_text} x={34} y={126.5} width={30} height={3} rx={1.5} />
        </g>
      </Part>

      {/* Participant tiles */}
      {TILES.map(({ v, tone }, i) => (
        <Part key={i} i={3 + i * 0.6}>
          <g transform={face}>
            <rect className={styles.jFeed} x={180} y={v} width={54} height={32} rx={5} />
            <circle className={styles.jDot} data-i={tone} cx={207} cy={v + 20} r={6} />
            <path className={styles.jBodyDome} d={`M${196} ${v + 7} a11 8 0 0 0 22 0 z`} />
          </g>
        </Part>
      ))}

      {/* Control bar: play, timeline, microphone, camera, leave */}
      <Part i={5.5}>
        <g transform={face}>
          <rect className={styles.jCtlBar} x={14} y={12} width={158} height={24} rx={12} />
          <circle className={styles.jPlay} cx={29} cy={24} r={9} />
          <path className={styles.jPlayGlyph} d="M26.5 19.5 L26.5 28.5 L34 24 Z" />
          <rect className={styles.jTrack} x={44} y={22.5} width={62} height={3} rx={1.5} />
          <rect className={styles.jTrackFill} x={44} y={22.5} width={38} height={3} rx={1.5} />
          <circle className={styles.jCtl} cx={118} cy={24} r={8} />
          <g transform="translate(118 24) scale(0.62 -0.62)">
            <path className={styles.jMic} d={MIC} />
          </g>
          <circle className={styles.jCtl} cx={138} cy={24} r={8} />
          <rect className={styles.jCtlGlyph} x={133.5} y={21.5} width={9} height={6} rx={1.5} />
          <rect className={styles.jCtlEnd} x={150} y={18} width={18} height={12} rx={6} />
        </g>
      </Part>

      {/* Keyboard and trackpad */}
      <Part i={7}>
        <g transform={flat(cy - 10)}>
          {[0, 1, 2, 3].map((r) =>
            Array.from({ length: 12 }, (_, c) => (
              <rect key={`${r}-${c}`} className={styles.jKey} x={-110 + c * 18} y={-62 + r * 17} width={14} height={12} rx={2} />
            )),
          )}
          <rect className={styles.jKey} x={-26} y={54} width={52} height={32} rx={5} />
        </g>
      </Part>

      {/* Desk microphone beside the keyboard */}
      <Part i={8}>
        <BoxM x={68} y={18} w={26} d={26} h={4} cx={CX} cy={cy} z={10} />
        <BoxM x={79} y={29} w={4} d={4} h={36} cx={CX} cy={cy} z={14} />
        <ellipse className={styles.jMicHead} cx={CX + mic[0]} cy={cy + mic[1] - 6} rx={10} ry={13} />
        {[-6, 0, 6].map((d) => (
          <line key={d} className={styles.jMicGrille} x1={CX + mic[0] - 8} y1={cy + mic[1] - 6 + d} x2={CX + mic[0] + 8} y2={cy + mic[1] - 6 + d} />
        ))}
      </Part>
    </Obj>
  );
}

/** Standalone SVG: the laptop on its own, assembling once when it scrolls into view. */
export function LaptopIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="80 200 640 688" className={className} role="img" aria-label="A laptop showing a live video class with a microphone and play controls">
      <Laptop inView />
    </svg>
  );
}

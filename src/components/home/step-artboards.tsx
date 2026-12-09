"use client";

import styles from "./journey.module.css";
import { BoxM, CX, CY, Obj, Part, flat } from "./iso-parts";
import { P } from "./iso";

type ObjProps = { active?: boolean; inView?: boolean };

const ZS = [10, 90, 170, 250] as const;
const GUIDES = [[-110, 80], [110, 80], [110, -80]] as const;
const HANDLES = [[-110, -80], [0, -80], [110, -80], [110, 0], [110, 80], [0, 80], [-110, 80], [-110, 0]] as const;

/**
 * Step 3, Build Portfolio: four floating artboards stacked like layers in a design tool: brand and
 * type, mobile screens, a dashboard, and a website wireframe on top with selection handles and a
 * pointer. Colours come from the section's CSS variables.
 */
export function Artboards({ active, inView }: ObjProps) {
  const cy = CY;
  const top = ZS[3] + 5;
  const ptr = P(78, 62, top);
  return (
    <Obj active={active} inView={inView}>
      <ellipse className={styles.jShadow} cx={CX} cy={cy + 34} rx={200} ry={100} />

      {ZS.map((z, k) => (
        <g key={z}>
          <BoxM x={-110} y={-80} w={220} d={160} h={5} cx={CX} cy={cy} z={z} />
          <Part i={1 + k * 1.5}>
            <g transform={flat(cy - z - 5)}>
              {k === 0 ? (
                <>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect key={i} className={styles.jSwatch} style={{ opacity: 0.25 + i * 0.18 }} x={-98 + i * 40} y={-70} width={34} height={34} rx={6} />
                  ))}
                  {[196, 150, 176, 110].map((w, i) => (
                    <rect key={w} className={styles.jCode_text} x={-98} y={-18 + i * 16} width={w} height={[8, 5, 5, 5][i]} rx={2.5} />
                  ))}
                  {[0, 1, 2, 3].map((i) => <rect key={i} className={styles.jWire} x={-98 + i * 50} y={50} width={40} height={16} rx={4} />)}
                </>
              ) : null}
              {k === 1 ? (
                <>
                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <rect className={styles.jWire} x={-100 + i * 68} y={-72} width={60} height={144} rx={9} />
                      <rect className={styles.jBar} x={-94 + i * 68} y={-64} width={48} height={14} rx={3} />
                      <rect className={styles.jCode_tag} x={-94 + i * 68} y={-42} width={34} height={5} rx={2.5} />
                      <rect className={styles.jWire} x={-94 + i * 68} y={-30} width={48} height={32} rx={4} />
                      <rect className={styles.jCode_text} x={-94 + i * 68} y={10} width={48} height={4} rx={2} />
                      <rect className={styles.jCode_attr} x={-94 + i * 68} y={20} width={30} height={4} rx={2} />
                      <circle className={styles.jDot} data-i={i} cx={-70 + i * 68} cy={52} r={6} />
                    </g>
                  ))}
                </>
              ) : null}
              {k === 2 ? (
                <>
                  <rect className={styles.jBar} x={-100} y={-72} width={34} height={144} rx={5} />
                  {[0, 1, 2, 3].map((i) => <rect key={i} className={styles.jCode_text} x={-94} y={-60 + i * 14} width={22} height={4} rx={2} />)}
                  {[34, 58, 42, 72, 50, 64].map((h, i) => (
                    <rect key={i} className={i % 2 ? styles.jCode_attr : styles.jCode_tag} x={-52 + i * 24} y={48 - h} width={16} height={h} rx={2} />
                  ))}
                  <circle className={styles.jDonut} cx={70} cy={-28} r={15} />
                  <path className={styles.jTrend} d="M-52 -50 L-30 -62 L-8 -46 L14 -66 L36 -52 L58 -68" />
                  <rect className={styles.jWire} x={36} y={6} width={62} height={60} rx={5} />
                </>
              ) : null}
              {k === 3 ? (
                <>
                  <rect className={styles.jBar} x={-98} y={-68} width={196} height={18} rx={4} />
                  {[0, 1, 2].map((i) => <circle key={i} className={styles.jDot} data-i={i} cx={-88 + i * 10} cy={-59} r={3} />)}
                  <rect className={styles.jWire} x={-98} y={-42} width={196} height={58} rx={5} />
                  <line className={styles.jWireLine} x1={-98} y1={-42} x2={98} y2={16} />
                  <line className={styles.jWireLine} x1={98} y1={-42} x2={-98} y2={16} />
                  <rect className={styles.jBtn} x={-84} y={-12} width={44} height={14} rx={7} />
                  {[0, 1, 2].map((i) => <rect key={i} className={styles.jWire} x={-98 + i * 68} y={26} width={60} height={42} rx={4} />)}
                  {HANDLES.map(([x, y], i) => <rect key={i} className={styles.jSel} x={x - 3.5} y={y - 3.5} width={7} height={7} />)}
                </>
              ) : null}
            </g>
          </Part>
        </g>
      ))}

      {/* Corner guides between the layers, and the pointer */}
      <Part i={8}>
        {GUIDES.map(([x, y], i) => {
          const a = P(x, y, ZS[0] + 5);
          const b = P(x, y, top);
          return <line key={i} className={styles.jWireLine} x1={CX + a[0]} y1={cy + a[1]} x2={CX + b[0]} y2={cy + b[1]} />;
        })}
        <path className={styles.jPointer} transform={`translate(${CX + ptr[0]} ${cy + ptr[1]})`} d="M0 0 L0 24 L6.5 18.5 L11 28 L15 26 L10.5 17 L19 16.5 Z" />
      </Part>
    </Obj>
  );
}

/** Standalone SVG: the artboard stack on its own, assembling once when it scrolls into view. */
export function ArtboardsIllustration({ className }: { readonly className?: string }) {
  return (
    <svg viewBox="80 200 640 688" className={className} role="img" aria-label="A stack of floating design artboards with wireframes, mobile screens and a dashboard">
      <Artboards inView />
    </svg>
  );
}

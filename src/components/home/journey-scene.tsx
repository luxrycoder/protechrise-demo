"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./journey.module.css";

const STEPS = [
  { id: "apply", n: "01", label: "Apply", color: "#38bdf8", title: "Choose Your Learning Path", body: "Pick from career-focused tracks and apply for a fully funded scholarship seat in minutes." },
  { id: "learn", n: "02", label: "Learn", color: "#f59e0b", title: "Master New Skills", body: "Three intensive months of live classes, real mentors and projects that prove what you can do." },
  { id: "certify", n: "03", label: "Certify", color: "#10b981", title: "Get Certified", body: "Finish the programme, earn your certificate and get career support until you land your first role." },
] as const;

const K = 1;
const C30 = 0.866;
const P = (x: number, y: number, z = 0): [number, number] => [(x - y) * C30 * K, (x + y) * 0.5 * K - z * K];
const pts = (l: Array<[number, number]>, cx: number, cy: number) => l.map(([x, y]) => `${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`).join(" ");

const H = 120;
const T = 16;
const CX = 400;
const CENTERS = [185, 425, 665] as const;

function Plane({ cy, index, active, color, children }: { cy: number; index: number; active: boolean; color: string; children: React.ReactNode }) {
  const top = [P(-H, -H), P(H, -H), P(H, H), P(-H, H)];
  const left = [P(-H, H), P(H, H), P(H, H, -T), P(-H, H, -T)];
  const right = [P(H, -H), P(H, H), P(H, H, -T), P(H, -H, -T)];
  return (
    <g className={`${styles.plane} ${active ? styles.planeOn : ""}`} style={{ ["--c" as string]: color }} data-plane={index}>
      <polygon className={styles.sideL} points={pts(left, CX, cy)} />
      <polygon className={styles.sideR} points={pts(right, CX, cy)} />
      <polygon className={styles.top} points={pts(top, CX, cy)} />
      <polygon className={styles.topTint} points={pts(top, CX, cy)} />
      <polygon className={styles.rim} points={pts(top, CX, cy)} />
      {children}
    </g>
  );
}

function Box({ x, y, w, d, h, cx, cy, z = 0 }: { x: number; y: number; w: number; d: number; h: number; cx: number; cy: number; z?: number }) {
  const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  const l = [P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)];
  const r = [P(x + w, y, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x + w, y, z)];
  return (
    <g className={styles.box}>
      <polygon className={styles.boxL} points={pts(l, cx, cy)} />
      <polygon className={styles.boxR} points={pts(r, cx, cy)} />
      <polygon className={styles.boxT} points={pts(t, cx, cy)} />
    </g>
  );
}

function Capsule({ x, y, text, color, on }: { x: number; y: number; text: string; color: string; on: boolean }) {
  const w = text.length * 9.2 + 40;
  return (
    <g className={`${styles.capsule} ${on ? styles.capsuleOn : ""}`} style={{ ["--c" as string]: color }} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-15} width={w} height={30} rx={15} />
      <circle cx={-w / 2 + 16} cy={0} r={3.5} />
      <text x={-w / 2 + 28} y={4.2}>{text}</text>
    </g>
  );
}

const SUBJECTS = ["MATH", "SCI", "ENG", "CS"];

export function JourneyScene() {
  const [step, setStep] = useState(0);
  const sentinels = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sentinels.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const cur = STEPS[step] ?? STEPS[0];
  const [cyTop, cyMid, cyBot] = CENTERS;
  const planeMatrix = (cy: number) => `matrix(${C30} 0.5 ${-C30} 0.5 ${CX} ${cy})`;

  return (
    <section className={styles.section} aria-labelledby="journey-title">
      <div className={styles.track}>
        <div className={styles.sentinels} aria-hidden="true">
          {STEPS.map((s, i) => (
            <div key={s.id} data-step={i} ref={(el) => { sentinels.current[i] = el; }} />
          ))}
        </div>

        <div className={styles.stage}>
          <div className={styles.left}>
            <h2 id="journey-title" className={styles.heading}>Apply, Learn, Grow</h2>
            <ol className={styles.stepper}>
              {STEPS.map((s, i) => (
                <li key={s.id} className={i === step ? styles.stepOn : i < step ? styles.stepDone : ""} style={{ ["--c" as string]: s.color }}>
                  <span className={styles.dot} />
                  <span className={styles.stepNum}>{s.n}</span>
                  <span className={styles.stepLabel}>{s.label}</span>
                  <span className={styles.bar}><i /></span>
                </li>
              ))}
            </ol>
            <div className={styles.copy} aria-live="polite">
              {STEPS.map((s, i) => (
                <div key={s.id} className={`${styles.copyItem} ${i === step ? styles.copyOn : ""}`} aria-hidden={i !== step}>
                  <h3 style={{ color: s.color }}>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.right}>
            <svg viewBox="0 0 800 860" className={styles.svg} role="img" aria-label={`Isometric view of the programme layers. Active step: ${cur.label}.`}>
              <defs>
                <pattern id="jdots" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.1" fill="#1b2438" />
                </pattern>
                <filter id="jglow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="9" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <rect width="800" height="860" fill="#06080e" />
              <rect width="800" height="860" fill="url(#jdots)" />
              <line x1={CX} y1={cyTop} x2={CX} y2={cyBot} className={styles.spine} />

              <Plane cy={cyBot} index={2} active={step === 2} color={STEPS[2].color}>
                <g className={styles.cap}>
                  <Box x={-26} y={-26} w={52} d={52} h={20} cx={CX} cy={cyBot} z={4} />
                  <polygon className={styles.board} points={pts([P(0, -66, 34), P(66, 0, 34), P(0, 66, 34), P(-66, 0, 34)], CX, cyBot + 6)} />
                  <polygon className={styles.boardEdge} points={pts([P(-66, 0, 34), P(0, 66, 34), P(66, 0, 34), P(66, 0, 28), P(0, 66, 28), P(-66, 0, 28)], CX, cyBot + 6)} />
                  <polygon className={styles.boardTop} points={pts([P(0, -66, 34), P(66, 0, 34), P(0, 66, 34), P(-66, 0, 34)], CX, cyBot)} />
                  <path className={styles.tassel} d={`M${CX} ${cyBot + P(0, 0, 34)[1]} L${CX + P(66, 0)[0]} ${cyBot + P(66, 0, 34)[1]} L${CX + P(66, 0)[0]} ${cyBot + P(66, 0, 8)[1]}`} />
                  <circle className={styles.tasselDot} cx={CX + P(66, 0)[0]} cy={cyBot + P(66, 0, 6)[1]} r={4.5} />
                </g>
              </Plane>

              <Plane cy={cyMid} index={1} active={step === 1} color={STEPS[1].color}>
                {[0, 1, 2, 3, 4].map((i) => {
                  const hh = [34, 58, 82, 52, 70][i] ?? 40;
                  return <Box key={i} x={-88 + i * 38} y={-18} w={22} d={36} h={hh} cx={CX} cy={cyMid} z={0} />;
                })}
              </Plane>

              <Plane cy={cyTop} index={0} active={step === 0} color={STEPS[0].color}>
                <g transform={planeMatrix(cyTop)} className={styles.flat}>
                  {SUBJECTS.map((s, i) => {
                    const x = (i % 2 === 0 ? -H : 0) + 10;
                    const y = (i < 2 ? -H : 0) + 10;
                    return (
                      <g key={s}>
                        <rect className={styles.card} x={x} y={y} width={H - 20} height={H - 20} rx={8} />
                        <text className={styles.cardText} x={x + (H - 20) / 2} y={y + (H - 20) / 2 + 5} textAnchor="middle">{s}</text>
                      </g>
                    );
                  })}
                </g>
              </Plane>

              <Capsule x={600} y={cyTop - 70} text="LIVE CLASSES" color={STEPS[0].color} on={step === 0} />
              <Capsule x={200} y={cyTop + 95} text="13 TRACKS" color={STEPS[0].color} on={step === 0} />
              <Capsule x={610} y={cyMid - 60} text="MODULE 3/5" color={STEPS[1].color} on={step === 1} />
              <Capsule x={190} y={cyMid + 90} text="MENTORS" color={STEPS[1].color} on={step === 1} />
              <Capsule x={600} y={cyBot + 70} text="CERTIFIED" color={STEPS[2].color} on={step === 2} />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

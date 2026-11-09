"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./home.module.css";

const img = (n: number) => `/images/hero/s${n}.webp`;

type Pill = { readonly src: string; readonly tall: boolean; readonly tone: string; readonly pos?: string };

const COLUMNS: ReadonlyArray<{ readonly speed: number; readonly mid?: boolean; readonly pills: readonly Pill[] }> = [
  {
    speed: 0.12,
    pills: [
      { src: img(1), tall: true, tone: "toneBlue" },
      { src: img(2), tall: false, tone: "toneOrange" },
    ],
  },
  {
    speed: -0.18,
    mid: true,
    pills: [
      { src: img(3), tall: false, tone: "toneDark" },
      { src: img(4), tall: true, tone: "tonePurple" },
      { src: img(5), tall: false, tone: "toneSand" },
    ],
  },
  {
    speed: 0.2,
    pills: [
      { src: img(6), tall: false, tone: "toneMint" },
      { src: img(2), tall: true, tone: "toneGreen" },
    ],
  },
];

export function HeroPills() {
  const cols = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    let frame = 0;
    const apply = () => {
      cols.current.forEach((el, i) => {
        const speed = COLUMNS[i]?.speed ?? 0;
        if (el) el.style.transform = `translateY(${Math.max(-60, Math.min(60, window.scrollY * speed))}px)`;
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        frame = requestAnimationFrame(apply);
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={styles.pillVisual} aria-hidden="true">
      <div className={styles.pillWrap}>
        <div className={styles.pillGrid}>
          {COLUMNS.map((col, i) => (
            <div
              key={i}
              ref={(el) => {
                cols.current[i] = el;
              }}
              className={`${styles.pillCol} ${col.mid ? styles.pillColMid : ""}`}
            >
              {col.pills.map((p, j) => (
                <div key={j} className={`${styles.pillCard} ${styles[p.tone]}`}>
                  <Image src={p.src} alt="" fill priority={j === 0} sizes="(max-width: 860px) 28vw, 180px" style={p.pos ? { objectPosition: p.pos } : undefined} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { trackArt } from "@/content/track-art";
import type { Track } from "@/lib/track-filters";
import { MotionProvider } from "@/components/motion-provider";
import { CourseCard } from "./course-card";
import { useViewportMode } from "./use-viewport-mode";
import styles from "./course-carousel.module.css";

/** How many tracks the homepage shows before sending visitors to /tracks. */
export const HOME_TRACK_LIMIT = 5;

/**
 * The first few tracks as a horizontal carousel. On phones the row ends in a "View all" card that grows into view as the
 * visitor swipes to the end and snaps into place; on desktop a button below the row does the same job.
 */
export function CourseCarousel({ tracks }: { readonly tracks: readonly Track[] }) {
  const shown = tracks.slice(0, HOME_TRACK_LIMIT);
  const scroller = useRef<HTMLDivElement>(null);
  const mobile = useViewportMode() === "mobile";
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  // 0 at the start of the row, 1 at the end: the end card scales and fades in over the last stretch of the swipe.
  const { scrollXProgress } = useScroll({ container: scroller });
  const ctaScale = useTransform(scrollXProgress, [0.65, 1], [0.84, 1]);
  const ctaOpacity = useTransform(scrollXProgress, [0.55, 1], [0.45, 1]);

  // On phones the card nearest the left snap point is the active one; its text animates in, the previous one's out.
  const syncActive = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    let best: { slug: string; d: number } | null = null;
    for (const child of Array.from(el.children) as HTMLElement[]) {
      const d = Math.abs(child.offsetLeft - el.offsetLeft - el.scrollLeft);
      if (child.dataset.slug && (!best || d < best.d)) best = { slug: child.dataset.slug, d };
    }
    if (best) setActiveSlug(best.slug);
  }, []);

  useEffect(() => {
    if (!mobile) return;
    let raf = 0;
    const el = scroller.current;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(syncActive);
    };
    syncActive();
    el?.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el?.removeEventListener("scroll", onScroll);
    };
  }, [mobile, syncActive]);

  const scrollBy = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * 620, behavior: "smooth" });

  return (
    <MotionProvider>
      <div>
        <div className={styles.bar}>
          <div className={styles.arrows}>
            <button type="button" className={styles.arrow} aria-label="Scroll tracks left" onClick={() => scrollBy(-1)}>
              ←
            </button>
            <button type="button" className={styles.arrow} aria-label="Scroll tracks right" onClick={() => scrollBy(1)}>
              →
            </button>
          </div>
        </div>

        <div className={styles.scroller} ref={scroller} tabIndex={-1}>
          {shown.map((track, i) => (
            <CourseCard
              key={track.slug}
              track={track}
              index={i}
              image={trackArt(i)}
              active={!mobile || track.slug === (activeSlug ?? shown[0]?.slug)}
            />
          ))}
          <motion.div className={styles.ctaSlot} style={{ scale: ctaScale, opacity: ctaOpacity }}>
            <Link href="/tracks" className={styles.cta}>
              <span className={styles.ctaEyebrow}>Keep exploring</span>
              <span className={styles.ctaTitle}>View All {tracks.length} Tracks</span>
              <span className={styles.ctaArrow} aria-hidden="true">
                →
              </span>
            </Link>
          </motion.div>
        </div>

        <div className={styles.viewAll}>
          <Link href="/tracks" className="btn btn-primary">
            View All Tracks →
          </Link>
        </div>
      </div>
    </MotionProvider>
  );
}

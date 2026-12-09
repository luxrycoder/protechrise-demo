"use client";

import { trackArt } from "@/content/track-art";
import { MotionProvider } from "@/components/motion-provider";
import type { Track } from "@/lib/track-filters";
import { CourseCard } from "./course-card";
import styles from "./course-carousel.module.css";

/**
 * The same cards as the homepage carousel, laid out as a grid (3 columns on desktop, 2 on tablet, 1 on phones).
 * `catalogue` is the full track list, so a track keeps the same artwork wherever it appears.
 */
export function CourseCardGrid({
  tracks,
  catalogue,
  apply = true,
}: {
  readonly tracks: readonly Track[];
  readonly catalogue: readonly Track[];
  /** Show "Apply for this track". False while applications are closed. */
  readonly apply?: boolean;
}) {
  return (
    <MotionProvider>
      <ul className={styles.gridWrap}>
        {tracks.map((track) => {
          const position = Math.max(0, catalogue.findIndex((t) => t.slug === track.slug));
          return (
            <li key={track.slug} className={styles.slot}>
              <CourseCard track={track} index={position} image={trackArt(position)} grid apply={apply} />
            </li>
          );
        })}
      </ul>
    </MotionProvider>
  );
}

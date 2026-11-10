"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { curriculumFor } from "@/content/curricula";
import { trackStats, type Track } from "@/lib/track-filters";
import styles from "./course-carousel.module.css";

const FORMAT_FACTS = ["3 months, live online in the evenings", "No experience needed: every track starts from the fundamentals"];

/** Up to four real module titles when the curriculum is published; otherwise the facts that hold for every track. */
function highlights(track: Track): string[] {
  const modules = curriculumFor(track.slug)?.modules.map((m) => m.title).slice(0, 4);
  return modules && modules.length > 0 ? modules : [...FORMAT_FACTS, ...trackStats(track)];
}

function Details({ track, apply, onClose }: { readonly track: Track; readonly apply?: boolean; readonly onClose?: () => void }) {
  return (
    <>
      {track.blurb ? <p className={styles.desc}>{track.blurb}</p> : null}
      <ul className={styles.bullets}>
        {highlights(track).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Link
          href={`/tracks/${encodeURIComponent(track.slug)}`}
          className={apply ? `${styles.detailsLink} ${styles.ghost}` : styles.detailsLink}
          onClick={onClose}
        >
          View Full Details {apply ? null : <span aria-hidden="true">→</span>}
        </Link>
        {apply ? (
          <Link href={`/apply?track=${encodeURIComponent(track.slug)}`} className={styles.detailsLink} onClick={onClose}>
            Apply for this track <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </div>
    </>
  );
}

/** The card's headline text slides down and fades out when the card stops being active, and slides up and fades in when it becomes active. */
export const copyVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: 20, transition: { duration: 0.2, ease: "easeIn" } },
};

/**
 * Desktop: hovering (or focusing) widens the card and reveals the curriculum beside the title.
 * Mobile: tapping slides a sheet up over the card with the same content.
 */
export function CourseCard({
  track,
  index,
  image,
  active = true,
  grid = false,
  apply = true,
}: {
  readonly track: Track;
  readonly index: number;
  readonly image: string;
  /** On phones only the card at the snap point shows its text; elsewhere every card is active. */
  readonly active?: boolean;
  /** Grid layout (quiz results, /tracks): the card fills its cell, widens over its neighbour on hover, and offers "Apply for this track". */
  readonly grid?: boolean;
  /** In grid layout, whether to offer "Apply for this track" (false while applications are closed). */
  readonly apply?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <article className={grid ? `${styles.card} ${styles.gridCard}` : styles.card} data-slug={track.slug}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" className={styles.img} loading="lazy" width={900} height={1200} />
      <div className={styles.shade} aria-hidden="true" />

      <AnimatePresence mode="wait" initial={false}>
        {active ? (
          <motion.div key={track.slug} className={styles.copy} variants={copyVariants} initial="hidden" animate="visible" exit="exit">
            <div className={styles.top}>
              <span className={styles.tag}>{track.category ?? "Track"}</span>
              <span className={styles.index} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div className={styles.main}>
              <h3 className={styles.title}>{track.name}</h3>
              <p className={styles.meta}>{[track.instructor, "3 months"].filter(Boolean).join(" · ")}</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className={styles.details}>
        <Details track={track} apply={grid && apply} />
      </div>

      <button type="button" className={styles.tap} aria-label={`Show the ${track.name} track details`} onClick={() => setOpen(true)} />

      <AnimatePresence>
        {open ? (
          <motion.div
            className={styles.sheet}
            role="dialog"
            aria-label={`${track.name} track details`}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
          >
            <div className={styles.sheetHead}>
              <span className={styles.tag}>{track.category ?? "Track"}</span>
              <button type="button" className={styles.close} aria-label="Close" onClick={() => setOpen(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <h3 className={styles.sheetTitle}>{track.name}</h3>
            <Details track={track} apply={grid && apply} onClose={() => setOpen(false)} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

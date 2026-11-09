"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type CSSProperties } from "react";
import { categoriesOf, filterTracks, trackAccent, trackStats, type Track } from "@/lib/track-filters";
import styles from "./track-catalogue.module.css";

/**
 * Track cards with a category filter. All tracks render on the server, so the catalogue is complete
 * without JavaScript; the filter chips only narrow the list once the page has hydrated.
 */
export function TrackCatalogue({ tracks }: { readonly tracks: readonly Track[] }) {
  const categories = useMemo(() => categoriesOf(tracks), [tracks]);
  const wanted = useSearchParams().get("category");
  const [active, setActive] = useState<string | null>(wanted && categories.includes(wanted) ? wanted : null);
  const [seenParam, setSeenParam] = useState(wanted);
  if (wanted !== seenParam) {
    // The nav dropdown links here with ?category=...; no param (or "All tracks") clears the filter.
    setSeenParam(wanted);
    setActive(wanted && categories.includes(wanted) ? wanted : null);
  }
  const visible = filterTracks(tracks, active);
  const position = useMemo(() => new Map(tracks.map((t, i) => [t.slug, i + 1])), [tracks]);

  return (
    <div>
      {categories.length > 1 ? (
        <div className={styles.filters} role="group" aria-label="Filter tracks by category">
          {[null, ...categories].map((category) => (
            <button
              key={category ?? "all"}
              type="button"
              className={styles.chip}
              aria-pressed={active === category}
              onClick={() => setActive(category)}
            >
              {category ?? "All tracks"}
            </button>
          ))}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} of {tracks.length} tracks
      </p>

      <ul className={styles.grid}>
        {visible.map((track) => (
          <li key={track.slug} className={styles.card} style={{ "--accent": trackAccent(track.color) } as CSSProperties}>
            <div className={styles.cardTop}>
              <span className={styles.category}>{track.category ?? "Track"}</span>
              <span className={styles.index} aria-hidden="true">
                {String(position.get(track.slug) ?? 0).padStart(2, "0")}
              </span>
            </div>
            <h3 className={styles.title}>
              <Link href={`/tracks/${encodeURIComponent(track.slug)}`} className={styles.titleLink}>
                {track.name}
              </Link>
            </h3>
            {track.blurb ? <p className={styles.blurb}>{track.blurb}</p> : null}
            <ul className={styles.meta} aria-label="Format">
              <li>3 months</li>
              <li>Live evenings</li>
              {trackStats(track).map((stat) => (
                <li key={stat}>{stat}</li>
              ))}
            </ul>
            <Link href={`/apply?track=${encodeURIComponent(track.slug)}`} className={styles.apply}>
              Apply for this track <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

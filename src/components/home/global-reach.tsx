import { flagFor } from "@/features/application/geo";
import { tickerCopies, type ApplicantCountriesData } from "@/lib/applicant-countries";
import { HOME } from "@/content/home";
import { SectionHeader } from "./section-header";
import styles from "./home.module.css";

const MAX_DISPLAYED = 30;
/** Items per ticker set, at least: ~16 items is several thousand px, wider than any screen. */
const MIN_ITEMS_PER_SET = 16;

/**
 * Same curve geometry and per-path stagger as usedivest.com's "Receive money from 100+
 * platforms" visual: a fixed fan of 10 curves from evenly spaced top points converging into
 * one bottom-center point, decoupled from how many ticker items are actually shown (Divest's
 * own fan doesn't track its scrolling logos either — it's a constant decorative backdrop).
 */
const FLOW_X = [80, 230, 380, 520, 640, 800, 920, 1060, 1210, 1360] as const;
const FLOW_DELAYS = [0, -0.37, -0.74, -1.11, -1.48, -1.85, -2.22, -2.59, -2.96, -0.13] as const;
const FLOW_CENTER = 720;

function flowPath(x: number): string {
  return `M${x} 0 C ${x} 112, ${FLOW_CENTER} 104, ${FLOW_CENTER} 214`;
}

type Props = { readonly data: ApplicantCountriesData | null };

/**
 * Hidden entirely when there's no live data. A fabricated or placeholder country list would be a
 * false trust signal, so this never falls back to one.
 */
export function GlobalReach({ data }: Props) {
  if (data === null || data.countries.length === 0) return null;

  const shown = data.countries.slice(0, MAX_DISPLAYED);

  // With only a few countries one pass of the list is narrower than the screen, so the loop would
  // start at the left edge and leave the right side empty. Repeating the list until a set is wider
  // than any screen keeps the row full and always sliding in from the right.
  const copies = tickerCopies(shown.length, MIN_ITEMS_PER_SET);

  const tickerItems = (keyPrefix: string, hiddenFromReaders: boolean) =>
    Array.from({ length: copies }, (_, copy) =>
      shown.map((country) => (
        <span
          key={`${keyPrefix}-${copy}-${country.name}`}
          className={styles.reachTickerItem}
          // Only the first pass is read out; the repeats exist to fill the row.
          aria-hidden={hiddenFromReaders || copy > 0 ? true : undefined}
        >
          <span aria-hidden="true">{flagFor(country.name)}</span>
          {country.name}
        </span>
      )),
    );

  return (
    <section className={`sec ${styles.reachSection}`} aria-labelledby="global-reach-title">
      <div className="container">
        <SectionHeader id="global-reach-title" {...HOME.globalReach} />
      </div>

      <div className={styles.reachTicker} aria-label="Countries applicants have applied from">
        {/* Divest's ticker moves one item width roughly every 4.5s; scaling by item count keeps
            that same graceful per-item pace regardless of how many countries are shown. */}
        <div className={styles.reachTickerTrack} style={{ animationDuration: `${shown.length * copies * 4.5}s` }}>
          <div className={styles.reachTickerSet}>{tickerItems("a", false)}</div>
          <div className={styles.reachTickerSet} aria-hidden="true">
            {tickerItems("b", true)}
          </div>
        </div>
      </div>

      <div className={styles.reachFlow}>
        <svg
          className={styles.reachFlowSvg}
          viewBox="0 0 1440 230"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
          focusable="false"
        >
          {FLOW_X.map((x) => (
            <path key={`base-${x}`} className={styles.reachFlowBase} d={flowPath(x)} />
          ))}
          {FLOW_X.map((x, i) => (
            <path
              key={`dash-${x}`}
              className={styles.reachFlowDash}
              d={flowPath(x)}
              style={{ animationDelay: `${FLOW_DELAYS[i]}s` }}
            />
          ))}
        </svg>

        <div className={styles.reachFlowEnd}>
          <span className={styles.reachFlowNode} aria-hidden="true">
            PR
          </span>
          <p className={styles.reachFlowLabel}>
            Applicants from <strong>{data.totalCountries}+</strong> countries
          </p>
        </div>
      </div>
    </section>
  );
}

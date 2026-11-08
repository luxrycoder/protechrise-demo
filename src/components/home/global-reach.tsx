import { flagFor } from "@/features/application/geo";
import type { ApplicantCountriesData } from "@/lib/applicant-countries";
import { HOME } from "@/content/home";
import { SectionHeader } from "./section-header";
import styles from "./home.module.css";

const MAX_DISPLAYED = 10;

type Props = { readonly data: ApplicantCountriesData | null };

/**
 * Hidden entirely when there's no live data. A fabricated or placeholder country list would be a false
 * trust signal, so this never falls back to one.
 */
export function GlobalReach({ data }: Props) {
  if (data === null || data.countries.length === 0) return null;

  const shown = data.countries.slice(0, MAX_DISPLAYED);
  const lastIndex = Math.max(shown.length - 1, 1);

  return (
    <section className="sec" aria-labelledby="global-reach-title">
      <div className="container">
        <SectionHeader id="global-reach-title" {...HOME.globalReach} />

        <div className={styles.reachPanel}>
          <ul className={styles.reachChipRow}>
            {shown.map((country) => (
              <li key={country.name} className={styles.reachChip}>
                <span aria-hidden="true">{flagFor(country.name)}</span>
                {country.name}
              </li>
            ))}
          </ul>

          <svg className={styles.reachLines} viewBox="0 0 800 220" aria-hidden="true" focusable="false">
            {shown.map((country, i) => {
              const x = 40 + (i * 720) / lastIndex;
              return (
                <path
                  key={country.name}
                  className={styles.reachPath}
                  d={`M ${x} 10 C ${x} 90, 400 90, 400 180`}
                  style={{ animationDelay: `${i * 0.12}s` }}
                />
              );
            })}
          </svg>

          <div className={styles.reachBrandMark} aria-hidden="true">
            PR
          </div>

          <p className={styles.reachCaption}>
            Applicants from <strong>{data.totalCountries}+</strong> countries
          </p>
        </div>
      </div>
    </section>
  );
}

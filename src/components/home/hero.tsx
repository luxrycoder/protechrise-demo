import Link from "next/link";
import { HOME } from "@/content/home";
import { HeroPills } from "./hero-pills";
import styles from "./home.module.css";

type Props = {
  /** True when the API reports a cohort taking applications. */
  readonly isOpen: boolean;
  readonly trackCount: number | null;
};

export function Hero({ isOpen, trackCount }: Props) {
  const { hero, campaign } = HOME;
  const proof = [
    `${campaign.spots} Scholarship Spots`,
    trackCount === null ? "Career-Focused Tracks" : `${trackCount} Career-Focused Tracks`,
    `${campaign.cohortLabel} Cohort`,
    "100% Online",
  ];

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className="container">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            {isOpen ? <p className={styles.badge}>{hero.badge}</p> : null}
            <h1 id="hero-title" className={styles.heroTitle}>
              {hero.headline.map((line) => (
                <span key={line} className={styles.heroLine}>
                  {line}
                </span>
              ))}
              <em>{hero.emphasis}</em>
            </h1>
            <p className={styles.heroSub}>{hero.sub}</p>
            <div className={styles.heroActions}>
              <Link href="/apply" className="btn btn-primary">
                {hero.cta}
              </Link>
              <span className={styles.heroNote}>
                Scholarship-funded tuition · {campaign.spots} spots · {campaign.cohortLabel} cohort
              </span>
            </div>
            <ul className={styles.proof}>
              {proof.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <HeroPills />
        </div>
      </div>
    </section>
  );
}

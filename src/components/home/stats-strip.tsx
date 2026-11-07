import { HOME } from "@/content/home";
import styles from "./home.module.css";

type Props = {
  readonly trackCount: number | null;
  /** Live onboarding fee like "₦19,500", or null when unavailable (the stat is then omitted). */
  readonly fee: string | null;
};

type Stat = { readonly value: string; readonly label: string };

export function StatsStrip({ trackCount, fee }: Props) {
  const { campaign, stats } = HOME;
  const items: Stat[] = [
    { value: campaign.spots, label: "Scholarship Spots" },
    ...(trackCount === null ? [] : [{ value: String(trackCount), label: "Career Tracks" }]),
    stats.funded,
    ...(fee === null ? [] : [{ value: fee, label: stats.fee.label }]),
    stats.duration,
  ];

  return (
    <section className={styles.stats} aria-label="Programme at a glance">
      <dl className={`container ${styles.statsList}`}>
        {items.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt className={styles.statLabel}>{stat.label}</dt>
            <dd className={styles.statValue}>{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

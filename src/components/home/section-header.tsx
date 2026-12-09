import styles from "./home.module.css";

type Props = {
  readonly label: string;
  readonly title: string;
  readonly sub?: string;
  readonly id?: string;
};

export function SectionHeader({ label, title, sub, id }: Props) {
  return (
    <header className={styles.sectionHeader}>
      <span className={styles.label}>{label}</span>
      <h2 id={id} className="sec-title">
        {title}
      </h2>
      {sub ? <p className={styles.sub}>{sub}</p> : null}
    </header>
  );
}

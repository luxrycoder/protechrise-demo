import { PERSONAS } from "@/content/personas";
import styles from "./home.module.css";

export function WhoItsFor() {
  return (
    <ul className={styles.personas}>
      {PERSONAS.map((persona) => (
        <li key={persona.label} className={styles.persona}>
          <span className={styles.personaLabel}>{persona.label}</span>
          <h3 className={styles.personaHeadline}>{persona.headline}</h3>
          <p className={styles.personaBody}>{persona.body}</p>
        </li>
      ))}
    </ul>
  );
}

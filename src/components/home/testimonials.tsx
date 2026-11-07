import { TESTIMONIALS } from "@/content/testimonials";
import { initialsOf } from "@/lib/track-filters";
import styles from "./home.module.css";

export function Testimonials() {
  return (
    <ul className={styles.testimonials}>
      {TESTIMONIALS.map((t) => (
        <li key={t.name} className={styles.testimonial}>
          <figure>
            <blockquote className={styles.quote}>
              <p>“{t.quote}”</p>
            </blockquote>
            <figcaption className={styles.who}>
              <span className={styles.avatar} aria-hidden="true">
                {initialsOf(t.name)}
              </span>
              <span>
                <span className={styles.whoName}>{t.name}</span>
                <span className={styles.whoRole}>{t.role}</span>
              </span>
            </figcaption>
            <ul className={styles.tags} aria-label="Track and highlights">
              {t.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </figure>
        </li>
      ))}
    </ul>
  );
}

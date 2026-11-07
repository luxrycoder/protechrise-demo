import Link from "next/link";
import styles from "./page.module.css";

// Phase 1 placeholder home. Section order follows the current site (hero, tracks, outcomes,
// community, scholars, FAQ, closing CTA) so Phase 2 can fill each section with real content.
const SECTIONS = [
  { id: "tracks", title: "Explore Our Career-Focused Tracks" },
  { id: "outcomes", title: "Built for Learners, Driven by Outcomes" },
  { id: "community", title: "Join Africa's Rising Tech Generation" },
  { id: "scholars", title: "What Our Scholars Say" },
] as const;

export default function HomePage() {
  return (
    <>
      <section className={`sec ${styles.hero}`}>
        <div className="container">
          <p className={styles.eyebrow}>Dev build</p>
          <h1 className={styles.title}>Build skills that open doors.</h1>
          <p className={styles.lede}>
            Scholarship-first tech training for Africa. This is the new front-end under construction.
          </p>
          <div className={styles.actions}>
            <Link href="/apply" className="btn btn-primary">
              Apply now
            </Link>
            <Link href="/#tracks" className="btn btn-ghost">
              See the tracks
            </Link>
          </div>
        </div>
      </section>

      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} className="sec">
          <div className="container">
            <h2 className="sec-title">{section.title}</h2>
            <p className={styles.placeholder}>Content arrives in Phase 2.</p>
          </div>
        </section>
      ))}
    </>
  );
}

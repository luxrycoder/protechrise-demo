import type { Metadata } from "next";
import styles from "@/components/prose.module.css";

export const metadata: Metadata = { title: "Apply" };

// Placeholder until the applicant flow is ported (Phase 3). Until then, applications happen on the live site.
const LIVE_APPLICATION_URL = "https://protechrise.com/application";

export default function ApplyPage() {
  return (
    <section className={styles.page}>
      <div className={`container ${styles.narrow}`}>
        <span className={styles.eyebrow}>Apply</span>
        <h1 className={styles.title}>The application form is moving here.</h1>
        <p className={styles.lede}>
          This dev site does not take applications yet. To apply today, use the live application.
        </p>
        <p style={{ marginTop: 28 }}>
          <a className="btn btn-primary" href={LIVE_APPLICATION_URL} rel="noopener">
            Go to the live application
          </a>
        </p>
      </div>
    </section>
  );
}

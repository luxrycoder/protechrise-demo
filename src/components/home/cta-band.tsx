import Link from "next/link";
import { HOME } from "@/content/home";
import styles from "./home.module.css";

export function CtaBand({ isOpen }: { readonly isOpen: boolean }) {
  const { cta, campaign } = HOME;
  return (
    <section className={styles.cta} aria-labelledby="cta-title">
      <div className={`container ${styles.ctaInner}`}>
        <h2 id="cta-title" className={styles.ctaTitle}>
          {cta.title}
        </h2>
        <p className={styles.ctaBody}>{isOpen ? `${cta.body} ${cta.openSentence}` : cta.body}</p>
        <Link href="/apply" className={`btn ${styles.ctaButton}`}>
          {cta.button}
        </Link>
        <p className={styles.ctaNote}>Free to join · {campaign.spots} scholarship spots</p>
      </div>
    </section>
  );
}

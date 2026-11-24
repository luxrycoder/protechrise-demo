import Link from "next/link";
import styles from "./error-pages.module.css";

export default function NotFound() {
  return (
    <section className="sec">
      <div className={`container ${styles.wrap}`}>
        <p className={styles.badge}>Error 404</p>
        <h1 className="sec-title">Page not found</h1>
        <p className={styles.body}>
          The page you&apos;re looking for may have moved or the link might be outdated. Let&apos;s get you back on track.
        </p>
        <div className={styles.actions}>
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/tracks" className="btn btn-ghost">
            Browse tracks
          </Link>
          <Link href="/faq" className="btn btn-ghost">
            Read the FAQ
          </Link>
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/features/newsletter/unsubscribe.module.css";

export const metadata: Metadata = {
  title: "Unsubscribed",
  description: "You've been unsubscribed from ProTech Rise Academy update emails.",
  robots: { index: false, follow: true },
};

export default function UnsubscribedPage() {
  return (
    <section className="sec">
      <div className={`container ${styles.wrap}`}>
        <p className={styles.badge}>✓ Unsubscribed</p>
        <h1 className="sec-title">You&apos;re off the list</h1>
        <p className={styles.body}>
          You won&apos;t get any more update or reminder emails from us. If you already applied, we&apos;ll still email
          you about your application&apos;s status — that&apos;s not affected.
        </p>
        <div className={styles.actions}>
          <Link href="/" className="btn btn-primary">
            Back to homepage
          </Link>
          <Link href="/status" className="btn btn-ghost">
            Check application status
          </Link>
        </div>
      </div>
    </section>
  );
}

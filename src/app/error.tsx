"use client";

import Link from "next/link";
import styles from "./error-pages.module.css";

type Props = {
  error: unknown;
  retry: () => void;
};

/** Route-segment error boundary. Details stay in server logs; visitors only see a calm recovery screen. */
export default function ErrorPage({ retry }: Props) {
  return (
    <section className="sec">
      <div className={`container ${styles.wrap}`}>
        <p className={styles.badge}>Something went wrong</p>
        <h1 className="sec-title">We couldn&apos;t load this page</h1>
        <p className={styles.body}>
          An unexpected error interrupted this request. You can try again, or head back to the homepage.
        </p>
        <div className={styles.actions}>
          <button type="button" onClick={() => retry()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}

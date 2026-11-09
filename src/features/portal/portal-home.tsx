"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buildHomeView, type DetailRow } from "@/features/portal/home-view";
import type { PortalHome } from "@/lib/api/schemas/portal";
import styles from "@/features/portal/portal.module.css";

const COUNTDOWN_EVERY_MS = 30_000;

/** The current time, refreshed every 30 seconds while the tab is visible. Client only: the home renders after the fetch. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(() => {
      if (document.visibilityState === "visible") tick();
    }, COUNTDOWN_EVERY_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return now;
}

type Props = {
  readonly home: PortalHome;
  readonly headingRef: React.RefObject<HTMLHeadingElement | null>;
  readonly onSignOut: () => Promise<void>;
};

export function PortalHomeView({ home, headingRef, onSignOut }: Props) {
  const view = buildHomeView(home);
  const now = useNow();
  const [signingOut, setSigningOut] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const signOut = async () => {
    setSigningOut(true);
    await onSignOut();
    if (mounted.current) setSigningOut(false);
  };

  return (
    <div className={styles.stack}>
      <section className={`${styles.card} ${styles.hero} ${styles.noPrint}`} aria-labelledby="portal-welcome">
        {view.eyebrow ? <p className={styles.eyebrow}>{view.eyebrow}</p> : null}
        <h1 id="portal-welcome" className={styles.title} ref={headingRef} tabIndex={-1}>{view.welcome}</h1>
        <p className={styles.lead}>Classes start in</p>
        <p className={styles.countdown} aria-live="off">{view.countdown(now)}</p>
        <p className={styles.lead}>{view.startLine}</p>
      </section>

      {view.details ? (
        <section className={`${styles.card} ${styles.noPrint}`} aria-labelledby="portal-details">
          <h2 id="portal-details" className={styles.h2}>Your details</h2>
          <Rows rows={view.details} />
        </section>
      ) : null}

      {view.community ? (
        <section className={`${styles.card} ${styles.noPrint}`} aria-labelledby="portal-community">
          <h2 id="portal-community" className={styles.h2}>Your community</h2>
          <p className={styles.lead}>The Official Course Group is where your cohort, tutors and announcements live.</p>
          {view.community.state === "ready" ? (
            <a className={styles.primary} href={view.community.href}>Join the Official Course Group</a>
          ) : (
            <p className={styles.note} role="status">{view.community.message}</p>
          )}
        </section>
      ) : null}

      {view.receipt ? (
        <section className={styles.card} aria-labelledby="portal-receipt" data-portal-receipt>
          <h2 id="portal-receipt" className={styles.h2}>Your receipt</h2>
          <Rows rows={view.receipt.rows} />
          <details className={styles.details}>
            <summary>Payment reference (last 6 characters)</summary>
            <p className={styles.mono}>{view.receipt.reference}</p>
          </details>
          <button type="button" className={`${styles.secondary} ${styles.noPrint}`} onClick={() => window.print()}>Print or save as PDF</button>
        </section>
      ) : null}

      <section className={`${styles.card} ${styles.noPrint}`} aria-labelledby="portal-help">
        <h2 id="portal-help" className={styles.h2}>Need help?</h2>
        <p className={styles.lead}>
          {view.support.text}{" "}
          {view.support.url ? <a href={view.support.url} rel="noopener noreferrer">Contact support</a> : null}
        </p>
        <p className={styles.note}>
          <Link href="/faq">Read the FAQ</Link>
        </p>
      </section>

      <p className={`${styles.center} ${styles.noPrint}`}>
        <button type="button" className={styles.linkButton} onClick={signOut} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"}</button>
      </p>
    </div>
  );
}

function Rows({ rows }: { readonly rows: readonly DetailRow[] }) {
  return (
    <dl className={styles.rows}>
      {rows.map((r) => (
        <div key={r.label} className={styles.row}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

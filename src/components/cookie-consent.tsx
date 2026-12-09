"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  loadConsentAnalytics,
  OPEN_CONSENT_EVENT,
  readConsent,
  revokeConsentAnalytics,
  writeConsent,
} from "@/lib/consent";
import { useAnalyticsNavigationGuard } from "@/lib/use-analytics-navigation-guard";
import styles from "./cookie-consent.module.css";

type Props = {
  readonly gaMeasurementId: string;
  readonly metaPixelIds: readonly string[];
  readonly policyVersion: string;
};

const SPACE_BUFFER_PX = 12;
const CONSENT_CHANGED_EVENT = "protechrise:cookie-consent-changed";

const subscribeConsent = (onChange: () => void) => {
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};
const getClientHasChoice = () => readConsent() !== null;
const getServerHasChoice = () => true;

export function CookieConsent({ gaMeasurementId, metaPixelIds, policyVersion }: Props) {
  const hasStoredChoice = useSyncExternalStore(subscribeConsent, getClientHasChoice, getServerHasChoice);
  const [reopened, setReopened] = useState(false);
  // Tracks dismissal in memory so the banner still closes when localStorage is blocked.
  const [dismissed, setDismissed] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  useAnalyticsNavigationGuard();

  const open = reopened || (!dismissed && !hasStoredChoice);

  useEffect(() => {
    if (readConsent()?.status === "accepted") {
      loadConsentAnalytics({ gaMeasurementId, metaPixelIds });
    }
    const onOpen = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, [gaMeasurementId, metaPixelIds]);

  useEffect(() => {
    if (!open) {
      document.body.style.paddingBottom = "";
      return;
    }
    let active = true;
    const reserveSpace = () => {
      const el = bannerRef.current;
      if (!active || !el) return;
      document.body.style.paddingBottom = `${el.getBoundingClientRect().height + SPACE_BUFFER_PX}px`;
    };
    reserveSpace();
    window.addEventListener("resize", reserveSpace);
    if (document.fonts?.ready) {
      document.fonts.ready.then(reserveSpace).catch(() => {});
    }
    return () => {
      active = false;
      window.removeEventListener("resize", reserveSpace);
      document.body.style.paddingBottom = "";
    };
  }, [open]);

  if (!open) return null;

  const handleDecline = () => {
    writeConsent("declined", policyVersion);
    revokeConsentAnalytics({ gaMeasurementId, metaPixelIds });
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
    setDismissed(true);
    setReopened(false);
  };

  const handleAccept = () => {
    writeConsent("accepted", policyVersion);
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
    // On a blocked page this records the choice but loads nothing until the next full page load, on purpose.
    loadConsentAnalytics({ gaMeasurementId, metaPixelIds });
    setDismissed(true);
    setReopened(false);
  };

  return (
    <div ref={bannerRef} role="region" aria-label="Cookie consent" className={styles.banner}>
      <div className={styles.inner}>
        <p className={styles.text}>
          We use optional analytics cookies (Google Analytics and Meta Pixel) only if you accept. Read our{" "}
          <Link href="/privacy" className={styles.link}>
            privacy policy
          </Link>{" "}
          for details.
        </p>
        <div className={styles.actions}>
          <button type="button" onClick={handleDecline} className={styles.decline}>
            Decline
          </button>
          <button type="button" onClick={handleAccept} className={styles.accept}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

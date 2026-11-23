"use client";

import { useEffect, useMemo, useState } from "react";
import { type Api, createApi } from "@/lib/api";
import styles from "./unsubscribe.module.css";

type Props = {
  readonly token: string;
  readonly api?: Api;
};

type ViewState =
  | { readonly kind: "loading" }
  | { readonly kind: "confirm"; readonly maskedEmail: string; readonly submitting: boolean; readonly error: string | null }
  | { readonly kind: "done" }
  | { readonly kind: "invalid" }
  | { readonly kind: "load-error" };

const INVALID_LINK_STATUSES = new Set([400, 404, 409, 410]);

export function NewsletterUnsubscribeView({ token, api: apiProp }: Props) {
  const api = useMemo(() => apiProp ?? createApi(), [apiProp]);
  const trimmedToken = token.trim();
  const [state, setState] = useState<ViewState>(() => (trimmedToken ? { kind: "loading" } : { kind: "invalid" }));

  useEffect(() => {
    if (!trimmedToken) return;
    let cancelled = false;
    void api.newsletter.unsubscribeInfo(trimmedToken).then((res) => {
      if (cancelled) return;
      if (res.ok) {
        if (res.data.alreadyUnsubscribed) {
          setState({ kind: "done" });
        } else {
          setState({
            kind: "confirm",
            maskedEmail: res.data.maskedEmail ?? "your email address",
            submitting: false,
            error: null,
          });
        }
        return;
      }
      if (res.error.status !== null && INVALID_LINK_STATUSES.has(res.error.status)) {
        setState({ kind: "invalid" });
        return;
      }
      setState({ kind: "load-error" });
    });
    return () => {
      cancelled = true;
    };
  }, [api, trimmedToken]);

  const handleConfirm = async () => {
    if (state.kind !== "confirm") return;
    setState({ ...state, submitting: true, error: null });
    const res = await api.newsletter.unsubscribe(trimmedToken);
    if (res.ok) {
      setState({ kind: "done" });
      return;
    }
    setState({
      ...state,
      submitting: false,
      error: "Something went wrong. Please try again.",
    });
  };

  if (state.kind === "loading") {
    return (
      <div role="status" className={styles.wrap}>
        <h1 className="sec-title">One moment…</h1>
      </div>
    );
  }

  if (state.kind === "load-error") {
    return (
      <div className={styles.wrap}>
        <h1 className="sec-title">We could not load this page</h1>
        <p role="alert" className={styles.body}>
          Check your connection and reload this page. If it keeps happening, contact admissions@protechrise.com.
        </p>
      </div>
    );
  }

  if (state.kind === "invalid") {
    return (
      <div className={styles.wrap}>
        <h1 className="sec-title">This link is not valid any more</h1>
        <p className={styles.body}>
          Contact admissions@protechrise.com and we will take you off the list.
        </p>
      </div>
    );
  }

  if (state.kind === "done") {
    return (
      <div className={styles.wrap}>
        <p className={styles.badge}>Unsubscribed</p>
        <h1 className="sec-title">You are unsubscribed</h1>
        <p className={styles.body}>
          You will not get any more newsletters. Emails about your application, payment and place on the programme will
          still reach you.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <h1 className="sec-title">Unsubscribe from newsletters?</h1>
      <p className={styles.body}>
        This stops newsletters to {state.maskedEmail}. Emails about your application and payment are not affected.
      </p>
      {state.error ? (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      ) : null}
      <button type="button" onClick={handleConfirm} disabled={state.submitting} className="btn btn-primary">
        {state.submitting ? "Unsubscribing…" : "Unsubscribe"}
      </button>
    </div>
  );
}

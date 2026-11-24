"use client";

import { type FormEvent, useId, useMemo, useState } from "react";
import { type Api, createApi } from "@/lib/api";
import { WaitlistInputSchema } from "@/lib/api/schemas/applications";
import styles from "./waitlist-form.module.css";

type Props = {
  readonly tracks?: readonly string[];
  readonly api?: Api;
};

type FormState =
  | { readonly kind: "idle" }
  | { readonly kind: "submitting" }
  | { readonly kind: "done"; readonly duplicate: boolean }
  | { readonly kind: "error"; readonly message: string };

export function WaitlistForm({ tracks = [], api: apiProp }: Props) {
  const api = useMemo(() => apiProp ?? createApi(), [apiProp]);
  const emailId = useId();
  const trackId = useId();
  const [email, setEmail] = useState("");
  const [track, setTrack] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<FormState>({ kind: "idle" });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      email,
      ...(track ? { track } : {}),
      ...(website ? { website } : {}),
    };
    const parsed = WaitlistInputSchema.safeParse(payload);
    if (!parsed.success) {
      setState({ kind: "error", message: parsed.error.issues[0]?.message ?? "A valid email is required." });
      return;
    }

    setState({ kind: "submitting" });
    const res = await api.waitlist.join(parsed.data);
    if (!res.ok) {
      setState({ kind: "error", message: res.error.message });
      return;
    }

    setState({ kind: "done", duplicate: res.data.message === "already-on-list" });
  };

  if (state.kind === "done") {
    return (
      <p role="status" className={styles.success}>
        {state.duplicate
          ? "You're already on the waitlist — we'll email you as soon as applications open."
          : "You're on the waitlist! We'll email you when the next cohort opens."}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      <div className={styles.field}>
        <label htmlFor={emailId} className={styles.label}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={styles.input}
        />
      </div>

      {tracks.length > 0 ? (
        <div className={styles.field}>
          <label htmlFor={trackId} className={styles.label}>
            Preferred track (optional)
          </label>
          <select
            id={trackId}
            name="track"
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className={styles.input}
          >
            <option value="">Not sure yet</option>
            {tracks.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {state.kind === "error" ? (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      ) : null}

      <div>
        <button type="submit" disabled={state.kind === "submitting"} className="btn btn-primary">
          {state.kind === "submitting" ? "Joining…" : "Join waitlist"}
        </button>
      </div>
    </form>
  );
}

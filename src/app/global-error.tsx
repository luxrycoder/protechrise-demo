"use client";

import { tokens } from "@/styles/tokens";

type Props = {
  error: unknown;
  retry: () => void;
};

/**
 * Root-layout error boundary. Replaces layout.tsx when a root error occurs (e.g., missing config),
 * so it defines its own document shell and self-contained styles from design tokens.
 */
export default function GlobalError({ retry }: Props) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background: `linear-gradient(180deg, ${tokens.colorBgWash} 0%, ${tokens.colorBg} 45%)`,
          color: tokens.colorInk,
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          lineHeight: 1.6,
        }}
      >
        <title>Something went wrong | ProTech Rise Academy</title>
        <main style={{ maxWidth: "520px", textAlign: "center" }}>
          <p
            style={{
              display: "inline-block",
              margin: "0 0 20px",
              padding: "6px 14px",
              borderRadius: "999px",
              background: tokens.colorPrimaryTint,
              color: tokens.colorPrimary,
              fontSize: "0.8rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            ProTech Rise Academy
          </p>
          <h1 style={{ margin: "0 0 14px", fontSize: "clamp(1.75rem, 4vw, 2.5rem)", lineHeight: 1.1 }}>
            Something went wrong
          </h1>
          <p style={{ margin: "0 0 28px", color: tokens.colorMuted, fontSize: "1rem" }}>
            We ran into an unexpected problem loading the site. Please try again in a moment, or return to the homepage.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                padding: "12px 24px",
                borderRadius: "10px",
                border: "1px solid transparent",
                background: tokens.colorPrimaryDeep,
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "0.95rem",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload after root layout failure */}
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "12px 24px",
                borderRadius: "10px",
                border: `1px solid ${tokens.colorBorder}`,
                background: tokens.colorBg,
                color: tokens.colorInk,
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

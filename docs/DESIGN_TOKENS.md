# Design tokens (W-02)

## Where they live

- **`src/styles/tokens.css`** is the source of truth for the colour and radius tokens. It holds nothing but custom
  properties (`:root`, and `[data-theme="dark"]` for the staff and sponsor dashboards), so another repo can vendor it
  as is. `src/app/globals.css` imports it and declares no colours of its own.
- **`src/styles/tokens.ts`** mirrors the values for the few places that cannot read a CSS variable: `next/og` image
  generation and `viewport.themeColor`.
- **`tests/design-tokens.test.ts`** keeps the two in step, checks that `tokens.css` is only custom properties, that the
  approved brand roles are in place, that the bright green is never used as text, and that every pairing meets WCAG AA.

## The approved brand (X-04, approved 14 Nov 2026)

| Token | Value | Role |
|---|---|---|
| `--color-primary` | `#047857` | Canonical primary: buttons, active links, green text (5.48:1 on white) |
| `--color-primary-bright` | `#059669` | The "Rise" in the wordmark, icons and large graphics only (3.77:1: fails as text) |
| `--color-primary-pressed` | `#065f46` | Hover and pressed states; badge text on `--color-primary-tint` |
| `--color-accent-*` | warm, cream, lavender, sky, mint | Decorative and categorical; pair with `--color-ink`, never white |

`--color-primary-deep` is kept (same value as primary) so existing styles keep working. Dark mode uses the approved
background and text values, with the mint as primary. The status colours (`--color-danger`, `--color-danger-tint`,
`--color-warning-ink`) and the dark-mode pressed, tint and status values are **additions** for the admin screens: the
brand proposal did not cover them. They are marked as such in `tokens.css`.

## How protechrise-platform gets them (decided by the owner, 14 Nov 2026: manual sync with guardrails)

This repo is the source of truth. `protechrise-platform` vendors `src/styles/tokens.css` into its own repo with a sync
script, and records the source commit and a checksum in a lock file. Its CI fails if the vendored file no longer matches
the lock, and a check can compare the lock with this repo's `main`. To change a token:

1. Change `tokens.css` and `tokens.ts` together here (the test fails if only one changes), and merge.
2. In `protechrise-platform`, run the sync script, review the diff, and commit the file and the lock together.

Never edit the platform's copy: the next sync would overwrite it and the checksum test would fail first.

A published package (for example `@protechrise/tokens` on GitHub Packages) is the next step if a third consumer appears
or hand syncing becomes a burden; it needs registry auth in both repos' CI and in the Coolify builds, which two consumers
do not justify yet.

## Not covered here

The `.module.css` files still carry hard-coded hex values (about 66 outside the token files). Moving them onto tokens
is a separate clean-up; this change only makes the tokens correct and shared. Fonts (Inter-only) are tracked separately.

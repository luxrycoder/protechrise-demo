# Design tokens (W-02)

## What exists today

One set of colour/radius/spacing values, declared in exactly two places that have to agree:

- `src/app/globals.css`'s `:root` block — everything in the DOM reads this.
- `src/styles/tokens.ts` — the handful of things that run outside the CSS cascade and can't read
  a custom property: `next/og` image generation (`opengraph-image.tsx`, `tracks/[slug]/
  opengraph-image.tsx`) and `viewport.themeColor` in `layout.tsx`.

`tests/design-tokens.test.ts` asserts the two stay in sync; nothing imports a literal hex value
directly anymore outside those two files. (Two previously-untracked literals, `#374151` and
`#4b5563` in the track OG image, were folded into `tokens.ts` as `colorOgCategoryLabel`/
`colorOgMetaText` rather than silently merged into an existing token — they're a slightly
different shade and changing that would be a visual change this PR isn't making.)

Values are unchanged from what's live today. This is a structural fix (W-02's "no hard-coded
colours" and "one tokens file"), not a rebrand — the actual brand decision is tracked separately
(X-04 / `protechrise-web#29`) and isn't approved yet.

## Open, not decided here

**Cross-repo distribution.** W-02 asks for this to be "published as a package or shared directory
used by both repos" — `protechrise-platform` (sponsor/admin UI) also needs these values, and
today it has its own, independently-set token block. This PR does not pick a distribution
mechanism; that's a real architectural call (a published npm package needs a registry that
doesn't exist yet for this org; a git submodule or a manual-sync script are the lower-infra
alternatives) and should be the owner's or whoever leads `lane:infra`'s decision, not assumed
here. Options, roughly in order of setup cost:

1. Manual sync: copy `tokens.ts`'s values into `protechrise-platform` by hand when they change,
   with a comment in both files pointing at the other. Zero infra, but relies on someone
   remembering.
2. A tiny private npm package (e.g. `@protechrise/tokens`) published to GitHub Packages, consumed
   by both repos. Needs registry auth set up in both repos' CI.
3. A git submodule or subtree shared between the two repos. No registry, but a rougher developer
   experience (submodules are easy to get into a stale state).

Recommendation, not a decision: option 2 once there's a reason to add a second shared package
anyway; option 1 until then, now that there's exactly one file per repo to keep in sync instead of
values scattered across several.

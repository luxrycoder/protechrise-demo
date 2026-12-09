# Changelog

## Unreleased: new home preview (`/new-home`), branch `luxry/new-home-flags-footer-font`

Built on top of `feat/new-home-3d`. Committed locally on this branch; not pushed.

### Header
- The site header is now fixed at the top and stays visible while scrolling (it used to scroll away). Applies to every page, since it is the shared site header.
- Its background is nearly opaque (96%) so page text no longer shows through it.
- On `/new-home` the header now follows that page's design system: solid ink outline, hard offset shadow, 18px corners, no blur, mint hover. Other pages keep the old look.
- Anchored links (for example `#tracks`) now stop below the header (`scroll-padding-top`).

### 3D hero and Process
- On desktop only (screens wider than 820px) the 3D stage is smaller: 8% off the top and 4% off the bottom. Hero and Process share one scene, so both change. Mobile is unchanged.

### Curriculum cards
- Removed all 3D: no tilt towards the pointer, no depth or perspective, no flip-in when they scroll into view.
- On hover a card now only expands and shows its details. The lift, the zoom on the photo and the rotating code badge are gone.
- Removed the "01 / 13" numbering.
- Category label: removed the coloured dot. The top-left glass label now uses the solid style of the old top-right badge (white card, outline, colour shadow).
- Removed the two-letter abbreviation badge from the top right, so each card has one label at the top.

### Country pills (Global Reach)
- Pills are flat and slide along a straight line like a ticker: no thickness, no curve, no turning. (The old circular track turned, so pills eventually left the view.)
- Each pill shows the country's real flag as the background, with no name and no dark overlay. The applicant counts are removed. Flags are self-hosted SVGs in `public/flags/` (114 files, from the MIT-licensed flag-icons package; licence file included).

### Learner stories
- Hovering a card now brings it forward as the active one: it squares up to you with a small lift (about 2.5% larger) and a slightly deeper shadow. Before, the wall only paused. The card in the middle gets the same, gentler, effect.

### Footer call-to-action
- The "Scholarship-funded tuition · spots · cohort" line now uses the body font instead of the mono font, so it fits the two families used elsewhere.

### Fonts
- Removed the mono font (JetBrains Mono) from the page. Everything now uses the two families: Bricolage Grotesque for headings and Inter for the rest. This includes the small text drawn inside the 3D scene.

### 3D student model
- Compressed: `student-v4.glb` is 1.5 MB (was 2.7 MB), about 0.8 MB over the network with gzip (was 1.5 MB). Same four animations (text, present, walk, stop) and the same skeleton. Method: smaller number storage for the mesh, and fewer animation keyframes.
- Not used: Meshopt compression, which would reach about 0.75 MB but needs the Content Security Policy to allow WebAssembly (`wasm-unsafe-eval`). That is a security-policy change for the owner to decide.
- `student-v3.glb` removed.

### Site-wide revamp (started)
- Nav: "How It Works" is now "Process" and is the first item, then Tracks.
- FAQ page: rebuilt in the new design system (outlined cards, hard shadow, plus-button accordion).
- Tracks page: now uses the same cards as the home page in a grid, with the category filter (the nav dropdown's `?category=` still works). Shows the bundled tracks if the API is down.
- Track detail pages: rebuilt in the new design system (hero with photo, fact cards, about/who it is for, curriculum by stage, reviews, what is included, related tracks, apply banner). They now use the bundled track data when the API is down, so "This track is temporarily unavailable" no longer shows for a known track.
- Nav "Process" now opens the new home's Process section (`/new-home#how-it-works`). The header is slimmer (about 66px instead of 96px).
- Track detail hero redesigned: big photo on the left with a highlights strip, and on the right the category, title, short facts, scholarship line, a full-width Apply button and a scholarship box.
- Track detail: fixed the black empty space in the facts card; the teacher intro is now a large centred "Meet the teacher" section (big name, role, large bio); "More in ..." uses the full track cards.
- Still to do: Apply, Status, Find my track, Sponsor, policy pages, footer, and the old home page at `/`.

### Not done yet
- A better-looking student model. Waiting on your choice of source.

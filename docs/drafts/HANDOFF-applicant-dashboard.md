# Handoff: applicant dashboard work (written 2026-11-12)

Paste the "Prompt for the new session" at the bottom into a new Claude Code session opened on this folder.

## Where things stand

- **Goal:** extend `/status` and `/portal` into one stage-aware applicant dashboard with things to do before the
  classroom (LMS) opens. Do not build a third page; do not rebuild LMS features.
- **Filed on GitHub** (`OctoberCoder/protechrise-web`): epic #176, children #177 to #186, plus a comment on #69.
  The issues are the source of truth. `docs/drafts/applicant-dashboard-issues.md` is the pre-filing draft (it uses
  D0-D10 placeholders: D0 = #176 ... D10 = #186) and can be deleted.
- **No code written yet.** Working tree: only untracked `.claude/`, `AGENTS.md` and `docs/drafts/`. Branch `main`.

## Blocked, needs a person

- **#177** product decisions: required tasks, gate behaviour, orientation required or not, reminder channels, due dates.
  Proposals are in the issue. Blocks #180, #185, #186.
- **#141** dev API: portal flags on and a paid test account. The portal has never run against real responses.
- **#180** is backend work in `waitlist-api` (`OctoberCoder/tech-rise-academy`), which has not been read. #181, #182,
  #183 and #185 need it.

## Ready to start now (frontend only, no new API)

- **#178** journey bar and "your next step" card on `/status` and `/portal`
- **#179** checklist progress and required/recommended groups (due dates wait for #180)
- **#184** class times in the learner's time zone, add to calendar (.ics)

## Things a new session should know

- Read `AGENTS.md` first: this Next.js version differs from training data; read `node_modules/next/dist/docs/` before coding.
- Read `docs/PORTAL.md` and `CONTRIBUTING.md`. Keep logic in pure, unit-tested files (`src/features/portal/*.ts`);
  components stay thin. Never fake data; staff text is plain text; links go through `safeLink`.
- Branch naming: `feat/<issue#>-slug`. Tests: `npm test`, `npm run typecheck`, `npm run lint`.
- Research conclusions behind the issues: short checklist (5-7 items) with "Applied" and "Paid" pre-ticked; hard-gate
  only legal items and confirmed details; reminders matter more than the page; pre-start progress is the earliest
  dropout signal; a short "why I'm doing this" reflection has the best evidence for learners in developing countries.

## Prompt for the new session

> Read docs/drafts/HANDOFF-applicant-dashboard.md, AGENTS.md and docs/PORTAL.md, then read GitHub issues #176 to #186
> with `gh issue view`. Start on #178 (journey bar and next-step card) on branch `feat/178-journey-bar`, following
> CONTRIBUTING.md. Do not start #180, #181, #182, #183, #185 or #186: they are blocked on #177 and #141.

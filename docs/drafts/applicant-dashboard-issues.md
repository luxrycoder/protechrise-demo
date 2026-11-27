# Draft issues: applicant dashboard ("getting ready" before the classroom opens)

> **Filed (note added 27 Nov 2026):** these drafts are now GitHub issues #176-#187, which are the source of truth. This file is kept as the original drafting record.

Drafts for review, written 2026-11-12. Nothing here has been filed on GitHub. Draft numbers (D0-D10) are placeholders;
real issue numbers replace them when filed. Labels, sizes, priorities and milestones are proposals.

Not verified: I have not read the backend (`waitlist-api` in `OctoberCoder/tech-rise-academy`). Every API item below
says what the web app needs; whether part of it already exists there must be checked when the issue is picked up.

| Draft | Title | Labels | Milestone |
|---|---|---|---|
| D0 | Epic: Applicant dashboard, getting ready before the classroom opens | `epic`, `area:applicant` | M2 |
| D1 | Decide: required tasks, gate behaviour, reminder channels | `needs-decision`, `area:applicant`, `size:S`, `P1` | M2 |
| D2 | Journey bar and "your next step" card on `/status` and `/portal` | `area:applicant`, `size:M`, `P1` | M2 |
| D3 | Checklist: progress, required vs recommended groups, due dates | `area:applicant`, `size:S`, `P2` | M2 |
| D4 | API: verified task types, due dates and "available from" | `area:api`, `size:M`, `P1` | M4 |
| D5 | Portal: form tasks (confirm details, study plan, "why I'm doing this") | `area:applicant`, `size:M`, `P2` | M2 |
| D6 | Portal: orientation task with a short check | `area:applicant`, `size:M`, `P2` | M2 |
| D7 | Portal: device and connection check | `area:applicant`, `size:S`, `P2` | M2 |
| D8 | Portal: class times in the learner's time zone, add to calendar | `area:applicant`, `size:S`, `P2` | M2 |
| D9 | Soft gate: classroom opens only when required tasks are done | `area:applicant`, `area:api`, `size:M`, `P1` | M2 |
| D10 | Reminders for unfinished required tasks | `area:api`, `needs-decision`, `size:M`, `P2` | M4 |
| — | Addition to existing #69 (admin: portal items and progress) | comment on #69 | M3 |

Suggested order: #141 (already open) and D1 first; then D2, D3, D4; then D5-D9; then D10 and #69.

---

## D0. Epic: Applicant dashboard, getting ready before the classroom opens

## Why
A paid learner waits days or weeks between payment and the classroom (LMS) opening. Today `/status` and `/portal`
show where they stand, but the only tasks are "I've done this" and "I accept". Programmes that give learners a short,
checked list of things to do before day one, and remind them, lose fewer learners before the start and can see early
who is stalling.

## Scope
- Extend `/status` and `/portal`; do not build a third page and do not rebuild any LMS feature here.
- Children: D1 to D10, plus the addition to #69.
- Out: Week 0 pre-work content and a skills check (they belong in the LMS; the portal only links and tracks), LMS
  single sign-on, and the read-only LMS progress summary (both already listed as not built in `docs/PORTAL.md`).

## Acceptance criteria
- [ ] All child issues are closed or explicitly dropped
- [ ] `docs/PORTAL.md` describes the new tasks, the gate and the reminders

## Depends on
- #141 Dev: portal flags on, a paid test account, and real portal fixtures

Size: XL (tracked through children)

---

## D1. Decide: required tasks, gate behaviour, reminder channels

## Why
The build issues need three product answers first. Getting the gate wrong either lets unprepared learners in or
blocks people who have paid.

## Scope
Decide and record in `docs/PORTAL.md`:
- **Which tasks are required.** Proposal: confirm details (name as on the certificate, time zone, WhatsApp number) and
  accept the learner agreement and code of conduct. Everything else is recommended.
- **What an unfinished required task does.** Proposal: the classroom button is replaced by "Finish these first" with
  the outstanding tasks; nothing else on the page is hidden. No recommended task ever blocks.
- **Whether orientation is required or recommended.** Proposal: recommended for the first cohort, reviewed after it.
- **Reminder channels.** Email only, or email and WhatsApp. WhatsApp needs a Business API account, approved message
  templates and an opt-in at application time.
- **Deadlines.** Whether tasks have due dates relative to class start (for example "7 days before").

## Acceptance criteria
- [ ] Each of the five points has a written decision and an owner
- [ ] D4, D9 and D10 are updated to match, and their `needs-decision` label removed where it applies

## Depends on
- Nothing

Size: S

---

## D2. Journey bar and "your next step" card on `/status` and `/portal`

## Why
An applicant has two pages with different layouts and has to work out for themselves what to do next. A single
picture of the journey with one clear next action is the pattern admitted-student portals converge on.

## Scope
- A shared stage bar on both pages: Applied → Offer → Paid → Getting ready → Classroom open. The current stage is
  marked; later stages are visible but not links.
- One "your next step" card at the top of each page, chosen by a pure function from data the pages already load
  (`/api/status/me`, `/api/portal/home`): claim the offer, wait for confirmation, the first unfinished required task,
  the first unfinished recommended task, or open the classroom.
- Keep both routes. Out: merging them into one URL, any new API field.

## Acceptance criteria
- [ ] The stage and the next step are worked out in pure, unit-tested functions covering every status and gate state the fixtures have
- [ ] A status or state the code does not know shows no stage bar rather than a wrong one
- [ ] The bar is a list with the current stage announced to screen readers (`aria-current="step"`), and works at 320px without horizontal scroll
- [ ] Exactly one next-step card, and it never points at something the learner cannot do yet

## Depends on
- #141 for checking against real responses (can start before it)

Size: M (2-3 days)

---

## D3. Checklist: progress, required vs recommended groups, due dates

## Why
A list with visible progress that does not start at zero is finished more often than one that does (the endowed
progress effect). Learners also need to tell "must do" from "nice to do".

## Scope
- Show "Applied" and "Paid" as two finished steps at the top of the checklist, drawn from data already on the page.
- Group tasks into "Before you can open the classroom" (required) and "Recommended before day one".
- A progress line ("4 of 7 done") counting the two finished steps.
- Show a due date when the API sends one (D4). A task that is not available yet stays visible with the date it opens.
- Out: badges, points, streaks.

## Acceptance criteria
- [ ] Grouping, counts and date wording are in `items-view.ts` and unit tested
- [ ] With no tasks from staff the checklist card stays hidden, as today (the two finished steps alone do not show it)
- [ ] Without due dates or availability from the API the card looks as it does now, plus groups and progress

## Depends on
- D4 for due dates and availability only; the rest can ship first

Size: S (about a day)

---

## D4. API: verified task types, due dates and "available from"

## Why
Today a task is `confirm` (the learner says they did it) or `consent`. Tasks that matter before class need the server
to know they were really done, and staff need deadlines.

## Scope
In `waitlist-api` (check first what `lib/portal-items.js` already supports):
- New `taskType` values: `details` (name on certificate, time zone, WhatsApp number), `plan` (study days and hours),
  `reflection` (free text), `quiz` (questions in the task, answers checked by the server), `device_check` (result posted
  by the page), `community` (done when the server sees the learner join; never completed from the page).
- `POST /api/portal/items/complete` accepts a typed payload per type and validates it on the server.
- Optional `dueAt` and `availableFrom` on a task.
- Unknown types must keep working as read-only in the current web app (it already treats them that way).
- In `protechrise-web`: schemas in `src/lib/api/schemas/portal.ts`, fixtures and the contract test.
- Out: authoring screens (that is #69).

## Acceptance criteria
- [ ] Each new type has a documented request and response, a fixture and a contract test
- [ ] A task cannot be marked done from the page for `community`, or with a payload that fails validation
- [ ] Free text has a length limit and is stored and shown as plain text only
- [ ] The current production web app shows the new types as read-only tasks and does not break

## Legacy reference
- `waitlist-api/lib/portal-items.js`, `waitlist-api/lib/portal-home.js`

## Depends on
- D1 (which types are needed)

Size: M (2-3 days)

---

## D5. Portal: form tasks (confirm details, study plan, "why I'm doing this")

## Why
Wrong names on certificates and wrong time zones cause support work later. A short written reason for joining is the
one pre-course exercise that raised completion for learners in developing countries in a large trial; a study plan
helps for the first weeks.

## Scope
- `details`: prefilled from the application; the learner confirms or corrects name, time zone and WhatsApp number.
- `plan`: pick study days and hours; shown back on the home afterwards.
- `reflection`: one prompt written by staff, a text box with a character counter.
- Each opens inside the checklist item, saves with one request per press, and can be edited until the cohort starts.
- Out: changing email or track here (track change stays on `/status`).

## Acceptance criteria
- [ ] Validation and payload building are pure and unit tested; server errors are shown next to the field
- [ ] Labels, error messages and focus handling follow the application form's patterns
- [ ] Nothing the learner typed is lost on a failed save
- [ ] Works at 320px and by keyboard alone

## Depends on
- D4

Size: M (2-3 days)

---

## D6. Portal: orientation task with a short check

## Why
Learners who know how the programme runs (live classes, pods, deadlines, where to ask for help) ask fewer questions
in week one and drop out less. A three-question check shows the page was read, not just opened.

## Scope
- A `quiz` task: staff text (plain text and safe links, optionally a video link that opens in a new tab), then the
  questions the API sends. The server marks the answers; the learner can retry.
- Out: hosting video, scoring beyond pass or not yet, anything graded.

## Acceptance criteria
- [ ] Answers are checked on the server; the correct answers never reach the browser before a pass
- [ ] A wrong attempt says which questions to look at again without shaming wording
- [ ] Questions are a fieldset of radio buttons per question, usable by keyboard and screen reader
- [ ] The page stays usable on a slow connection: no video is loaded unless the learner opens it

## Depends on
- D4

Size: M (2-3 days)

---

## D7. Portal: device and connection check

## Why
In week one learners lose most time to setup, not learning. Many will join from a phone or a shared laptop on
mobile data; it is better to find out before the first live class.

## Scope
- A `device_check` task that reports, in the browser: screen size, browser and version against what the LMS and the
  live-class tool support, and a rough connection speed (one small download from our own origin).
- Plain-language result ("Good for live classes" / "Classes will work, video may be poor" / "Please try another
  device or browser") and what to do about it. The learner can run it again on another device.
- Post only the summary result, never raw device details.
- Out: camera and microphone tests, anything that needs a permission prompt.

## Acceptance criteria
- [ ] The thresholds are written down in `docs/PORTAL.md` and agreed with whoever runs the live classes
- [ ] The test download is under 500 KB and runs only when the learner presses the button
- [ ] The result logic is pure and unit tested; a failed measurement says "could not check", never a pass or a fail
- [ ] The privacy page covers what is stored, or the task stores nothing beyond pass / warn / fail

## Depends on
- D4

Size: S (about a day)

---

## D8. Portal: class times in the learner's time zone, add to calendar

## Why
Learners are in several time zones. A missed first class is a strong predictor of dropping out, and "I got the time
wrong" is avoidable.

## Scope
- In "Upcoming sessions", show each time in the learner's time zone with the cohort's time zone beside it when they differ.
- "Add to calendar" per session and for all sessions: an `.ics` file built in the browser from data already on the page.
- Out: Google or Outlook sign-in, recurring-rule editing, reminders (D10).

## Acceptance criteria
- [ ] Time-zone wording and the `.ics` text are pure and unit tested, including a daylight-saving change and a session crossing midnight
- [ ] The `.ics` opens correctly in Google Calendar, Apple Calendar and Outlook (checked by hand, noted in the PR)
- [ ] Staff text in the file is escaped per RFC 5545; links pass `safeLink`
- [ ] A session with no readable start time is left out, as today

## Depends on
- Nothing (staff need #69 to author sessions)

Size: S (about a day)

---

## D9. Soft gate: classroom opens only when required tasks are done

## Why
The learner agreement and correct details must be in place before a learner enters the classroom, but a learner who
has paid should never be blocked by anything optional or left guessing why a button is missing.

## Scope
- API: `POST /api/status/lms-handoff` refuses while a required task is unfinished, and `lms.state` in
  `/api/portal/home` reports it (for example `tasks_pending`). The rule lives on the server only.
- Web: for that state the classroom card says "Finish these first", lists the outstanding required tasks and links to
  each. When the last one is done the card updates without a reload.
- A task staff add or make required after the classroom has opened does not lock out learners already inside
  (decide in D1; proposal: it shows as a banner, not a block).
- Out: gating the community, the receipt or anything else.

## Acceptance criteria
- [ ] The hand-off cannot be obtained by calling the API directly while a required task is open
- [ ] `lms-card.ts` handles the new state; unit tests cover it and an unknown state still reads "not available"
- [ ] Recommended tasks never change the classroom card
- [ ] The existing hand-off safety rules in `docs/PORTAL.md` are unchanged

## Depends on
- D1, D4

Size: M (2-3 days)

---

## D10. Reminders for unfinished required tasks

## Why
A checklist nobody is reminded about gets ignored. Short, specific reminders about one unfinished step raised
enrolment by 3 to 7 points in randomized trials of admitted students.

## Scope
- Check first what the legacy admin "nudge" action (`/api/admin/portal/*`) already sends; build on it.
- Automatic reminder when a required task is unfinished N days after payment and again N days before class start.
  One task per message, with a sign-in link to `/portal`. Stop when the task is done.
- A cap on messages per learner per week, and an unsubscribe for everything except messages needed to deliver the course.
- Channel per D1. WhatsApp only with recorded opt-in and approved templates.
- Out: marketing messages, reminders for recommended tasks (revisit after the first cohort).

## Acceptance criteria
- [ ] No reminder is sent for a finished task, to a refunded or withdrawn learner, or above the weekly cap
- [ ] Every send is logged with learner, task, channel and result, and visible to staff (#69)
- [ ] Timing runs against the simulated clock in tests
- [ ] The message contains no token or personal detail beyond the first name

## Depends on
- D1, D4

Size: M (2-3 days)

---

## Addition to existing #69 (M3: Admin: portal items and progress)

Proposed comment, not a new issue:

> From the applicant dashboard work (D0): two additions to this page's scope.
> - Authoring for the new task types (D4): quiz questions and answers, due date, "available from", required or recommended.
> - A "who is stalled" view: learners in the next cohort sorted by unfinished required tasks and days since last
>   sign-in, with the reminder log (D10) per learner. Pre-start progress is the earliest dropout signal we have.
> If this makes the issue larger than M, split the stalled view out.

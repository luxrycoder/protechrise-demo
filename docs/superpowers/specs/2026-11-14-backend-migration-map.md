# Backend replacement — route and data migration map

> **Historical (marked 27 Nov 2026): superseded by platform ADR-0009** (`docs/adr/0009-platform-hostname-and-cookie-model.md` in `OctoberCoder/protechrise-platform`). Signed-in pages, admin and the backend now live in the platform repo, which is the source of truth. Kept for the record; do not plan work from this file.

**Status: Audit draft, not approved.** This map records a proposed disposition for the first full-stack replacement.
It is not an ETL specification and does not authorize a migration or production change.

Source material: `protechrise-web/docs/API_CLIENT.md`, `docs/LEGACY_URLS.md`, `docs/PORTAL.md`; the legacy
`waitlist-api/app.js`, `lib/db.js`, and relevant domain modules; and the user-provided count-only inventory from
`waitlist-2026-11-13.db` (`PRAGMA quick_check=ok`). No row-level production data was inspected.

The companion architecture draft is [`2026-11-14-full-stack-replacement-design.md`](2026-11-14-full-stack-replacement-design.md).

## Relationship to the previous infrastructure plan

`tech-rise-academy/waitlist-api/docs/resilient-infrastructure-plan.md` is marked **planned, not started**. It describes
a different future path: prove multi-instance correctness on SQLite first, add an application standby, Redis, Cloudflare
load balancing, and a PostgreSQL primary with automatic-failover standby later. It also records a 10–20k applicant burst
assumption and a UK/EU data-location default with a Nigerian data-protection question open.

The owner has superseded the old technical topology with the current replacement target: a new UK/EU Coolify+app VM and
a separate UK/EU PostgreSQL VM, no SQLite in the new backend, with database RPO ≤15 minutes and RTO ≤4 hours. The
existing East US Coolify host remains for legacy/homelab during transition, so three VMs may exist temporarily. Move
the source SQLite archive to UK/EU before retaining it. The old SQLite-first sequence, Redis/multi-app-node plan,
automatic-failover target, and 10–20k burst assumptions are historical only unless the owner reopens them.

The owner confirmed on 2026-11-14 that UK/EU covers production application processing/logs, database storage, and backups.
The Nigerian data-protection question and external processor terms remain legal validation gates; select exact regions
only after confirming the applicable requirements.

Region agility means choosing among **approved UK/EU regions**, not allowing arbitrary global fallback. The web source and
legacy backend domain code contain no region-specific constants; region selection belongs in infrastructure and runtime
configuration. A placement fallback before cutover is different from live database failover after writes begin.

## Infrastructure inventory (removed)

The read-only Coolify and Azure inventory taken on 2026-11-14 was removed on 27 Nov 2026 (review of web #225); infrastructure facts are tracked in the platform repo (issues #522 and #526-#528).

**Residency consequence:** the current Coolify/app VM in East US cannot serve the production app under the owner's
confirmed scope. The working recommendation is a two-VM production footprint for the new product: a dedicated UK/EU
Coolify+app VM and a separate UK/EU PostgreSQL VM. Keep the existing East US Coolify host for legacy/homelab services
during the transition; remove production PII/log processing from it after cutover and approved retention. This means
three VMs may exist temporarily. The import snapshot and retained archive need the same compliant transfer/retention
plan. The current Cloudflare Tunnel location is unknown and must be routed to the UK/EU app host. Review Cloudflare and
other external processors for data-transfer/logging implications before provisioning.

The exact UK/EU region remains selectable by preflight once legal allowlist, SKU, quota, disk, VNet, and backup support
are checked. If no eligible region is available, stop and ask the owner—do not fall back outside UK/EU. This does not
provide automatic failover if the chosen region fails.

## Disposition labels

- **Migrate:** required in the new live system for the agreed first-release journeys.
- **Migrate / reconcile:** preserve the record, but classify or verify its state before importing or performing work.
- **Rebuild:** a derived index/cache is reconstructed from authoritative records and checked against the source.
- **Archive:** keep in the restricted, immutable source archive; do not build the old feature in the first release.
- **Decision:** the product behavior or record owner is not yet settled. No silent dropping or replay is allowed.

## 1. Endpoint and URL map

The API paths below are grouped by flow. The route names reflect the current frontend client, the server-side reads, and
the legacy URLs documented in the web repository. The new backend contract may differ; exact old URLs embedded in emails
and external callbacks are a separate compatibility contract.

| Flow | Existing routes / paths | First-release disposition |
|---|---|---|
| Public catalogue and form | `GET /api/tracks`, `/api/public-fee`, `/api/public-applicant-countries`; `GET /api/applications/check-email`; `POST /api/applications` | **Migrate.** Support both award and apply-and-pay variants per cohort; backend validates independently of the browser. |
| Waitlist | `POST /api/waitlist` | **Decision.** The typed client exists, but no current web UI call was found. Preserve the 7 rows and 13 email records; confirm whether the new product still offers waitlist sign-up. |
| Applicant status and sign-in | `POST /api/status/request-link`, `GET /status/verify`, `GET /api/status/me`, `POST /api/status/logout`, `/api/status/track-change`, `/api/status/switch` | **Migrate.** Keep email-link URLs and same-origin session behavior. Define a compatibility window for still-valid links signed by the old service; old session cookies may require reauthentication. |
| Claim and payment | `/claim?token=`, `/api/claim/start-info`, `/api/claim/accept`, `/api/claim/confirmed`, `/claim/confirmed?ref=`, `POST /api/paystack-webhook` | **Migrate.** Preserve claim tokens/windows, deadlines, checkout references, verified payment evidence, and idempotency. Paystack signatures must be checked on the exact raw body. |
| Pre-class portal | `/portal`, `/api/portal/state`, `/api/portal/home`, `/api/portal/items/complete`, `/api/status/lms-handoff` | **Migrate.** Keep consent acceptance tied to the exact content version/hash. The portal remains pre-LMS; courses stay in the third-party LMS. |
| Staff operations—core | Legacy `/dashboard/*` and `/api/admin/*` groups for login/2FA/roles, application list/detail/review/status, cohort/track assignment, payment verification, portal item authoring/progress, audit, and recycle/restore | **Build in the new admin.** Retire only after staff sign-off. Start with permissions and the essential review/payment/cohort/portal screens; define the final screen checklist before implementation. |
| Payment and email callbacks | `/api/paystack-webhook`; current configured email-provider webhook paths (`mailgun`, `mailjet`, `brevo`, `resend`, ACS) | **Migrate / reconcile.** Confirm which providers and callback URLs are actually live. Preserve signatures, event IDs, dedupe evidence, and retry behavior. |
| LMS and community | `/api/lms/events`, `/api/status/lms`, `/community`, `/community/pod` | **Migrate / reconcile.** Preserve active external identities, entitlements, handoff state, and event dedupe. Do not re-provision or re-invite everyone on import. |
| Referral links and portal | `/r/<code>`, `/referrer/verify`, `/api/referrer/*`, `/referrer` | **Decision.** The new web app has a referrer API client but no referrer page. There are 96 referrers and four outstanding payouts. Keep existing codes/routes working if they are still distributed; defer the full portal, but never lose attribution or payout obligations. |
| Other legacy token links | `/sponsored?token=`, `/join?token=`, `/newsletter-unsubscribe?token=`, `/unsubscribed`, `/api/sponsorship/*`, `/api/join/*` | **Archive / verify active links.** Sponsor and sponsorship tables are empty, as are newsletter rows. Confirm no unexpired links or external emails remain before retiring handlers. |
| Legacy page routes | `/application`, `/application.html`, `/scholarship`, `/index.html`, `/faq.html`, `/privacy.html`, `/refund-policy.html` | **Preserve redirects** to the new pages, including query strings and attribution where applicable. |
| Analytics and marketing | Admin email campaigns, retarget, newsletter, acquisition analytics/export routes | **Archive / defer.** Do not dispatch queued campaigns as part of migration. Keep any required unsubscribe/suppression evidence. |

### URL and token rules

- Keep the public hostname and all required paths used in old applicant/award/payment emails.
- Claim tokens are stored with application/claim-window records and must be copied exactly for still-valid claims.
- Status/referrer magic links are signed tokens; copying `link_uses` alone does not make them verifiable. Either verify old
  signatures for a bounded compatibility window, or explicitly expire/reissue those links. This is an owner-visible
  decision; never silently strand valid payment claims.
- Do not move browser cookies to a cross-origin API host. The web app should proxy browser API calls to the private API.
  Provider callbacks need a separately tested, raw-body-preserving route.

## 2. Database table migration map

Snapshot row counts were removed on 27 Nov 2026 (review of web #225); the platform repo's import docs and ETL dry-run reports hold them. “Migrate” may mean transforming to a new normalized schema; it does
not mean retaining the SQLite schema unchanged.

| Domain / source tables | Proposed disposition | Migration notes / gates |
|---|---|---|
| **Applicants:** `applications`, `application_status` | **Migrate all** | Preserve stable application identity, current business status, status history, consent/policy versions, payment flags, cohort/track/referrer attribution, and timestamps. `applications.current_status` is an employment/education value; workflow stage is the latest `application_status` event. |
| **Deleted/recoverable applicants:** `deleted_applications`, `deleted_application_status`, `deleted_application_emails`, `deleted_track_change_requests` | **Migrate as recoverable history** | Keep original application IDs and relations. Do not purge or drop an application with payment/claim evidence during import. The payment that has no active application must be checked against `deleted_applications.original_id`. |
| **Review and change history:** `application_scores`, `track_change_requests` | **Migrate requests; include scoring schema if review uses it** | Preserve requests and decisions. There are no score rows in this snapshot; whether new reviewers score applications is a first-release admin decision. |
| **Staff identity/security:** `admin_users`, `audit_log`, `applicant_session_epochs`, `link_uses` | **Migrate identity/roles and audit; reconcile token state** | Map staff accounts and roles, not active stateless cookies. Require fresh sign-in and likely MFA re-enrollment. Preserve audit actor mapping. Preserve used-link hashes until expiry; handle old signed links via the bounded compatibility rule above. |
| **Cohorts/catalog:** `cohorts`, `tracks`, `cohort_tracks` | **Migrate** | Preserve cohort fees, flow (`award` vs `pay-at-apply`), close/start dates, timezone, track IDs, and historical references. The source has Cohort 1 and Cohort 2 application activity; Cohort 3 must also be reviewed. |
| **Configuration:** `meta` | **Curate only** | Do not copy the whole key/value table. Separate safe product settings from environment values, credentials, feature flags, and one-off operational state. Provision secrets independently per environment. |
| **Claims and payments:** `claim_windows`, `checkout_attempts`, `payments`, `payment_cancellations` | **Migrate all and reconcile** | Preserve provider references, exact amounts/currencies, trusted-test evidence, immutable webhook receipts, fee/category, deadlines, replacement/supersession and status. One payment row lacks an active application; determine whether it belongs to a soft-deleted app before classification. |
| **Student identity:** `student_id_registry` | **Migrate all** | IDs are durable and unique; preserve active and superseded history, application mapping, and payment reference. Do not re-mint IDs during migration. |
| **Portal content/progress:** `portal_items`, `portal_item_versions`, `portal_progress`, `portal_acceptances`, `portal_nudges` | **Migrate content/version/acceptance; reconcile progress** | Preserve approved content and exact consent versions/hashes. Empty tables still require a schema decision if the new admin feature supports them. Never mark a learner’s consent complete during import. |
| **Pods and current placement:** `pods`, `pod_assignments`, `pod_assignment_history`, `cohort_pod_policies`, `pod_sequences`, `pod_resources` | **Migrate canonical assignments and policies** | Preserve current pod membership, reassignment history, frozen allocation policies, and external resource/group IDs. Do not recalculate historical placements from today’s applicant data. |
| **Pod allocation evidence/state:** `pod_allocation_clock`, `pod_allocation_commits`, `pod_allocation_seal`, `pod_allocation_state`, `pod_eligibility_current`, `pod_eligibility_dirty`, `pod_eligibility_journal`, `pod_notification_batches`, `pod_notification_recipients`, `pod_receipt_observations`, `pod_schedule_dirty`, `pod_work` | **Migrate frozen evidence; rebuild only derived state; reconcile pending work** | Allocation journals and payment receipt observations may be required to prove historical/frozen allocation. Keep them in the archive regardless; import the evidence for any cohort whose allocation/review still depends on it. Rebuild caches/dirty indexes only with a source-to-target consistency check. Quarantine, do not blindly replay, outstanding work. |
| **Discourse identity/entitlement:** `discourse_accounts`, `discourse_enrollments`, `discourse_managed_groups`, `discourse_invites`, `discourse_membership_proofs` | **Migrate current mapping/entitlement state** | Preserve external user/group IDs, active/revoked status, pending invite/redemption state, and proof needed to prevent duplicate invitations. Snapshot baseline: 637 active, 2 revoked enrollments. |
| **Discourse operations/history:** `discourse_budget`, `discourse_observed`, `discourse_page_signatures`, `discourse_pod_state`, `discourse_progress`, `discourse_results`, `discourse_reviews`, `discourse_steps`, `discourse_writers`, `discourse_email_logs` | **Migrate current retry/dedupe controls; archive resolved observations/logs** | Inspect each table’s read/write path before final mapping. Keep any active retry lease, sequence, signed-event, or rate-limit state needed to avoid repeating a side effect. Do not reproduce credentials or secrets from the database. |
| **LMS integration:** `lms_enrollment_snapshots`, `lms_event_receipts`, `lms_sync_results`, `lms_sync_retained` | **Migrate current state and dedupe; reconcile blocked events** | Preserve current enrollment snapshots and event IDs/versions. Do not resend an event until its status is reconciled with the LMS. |
| **Applicant/waitlist email history:** `application_emails`, `waitlist_emails` | **Migrate minimal delivery evidence; archive full PII payloads** | Preserve message/provider identifiers, event status, suppression/complaint/unsubscribe evidence, and applicant-facing history where required. Retain rendered bodies only in the restricted archive if they are not needed in the new live app. |
| **Email dispatch and worker queues:** `email_dispatches`, `email_jobs`, `scheduled_jobs`, `acs_send_reservations` | **Migrate/reconcile; no automatic replay** | Freeze legacy sends, reconcile provider receipts, and approve only still-valid work for the new outbox. Keep rate-limit accounting for the provider or allow its window to expire safely. |
| **Email configuration/automation:** `automations`, `email_templates`, `email_template_versions` | **Migrate only first-release transactional behavior** | Confirm the actually active provider and which templates/automations are transactional. Keep approved versions needed for application/payment/portal communications; defer bulk campaign editing. Never send test emails to real recipients during rehearsal. |
| **Waitlist:** `waitlist`, `waitlist_emails` | **Preserve; product decision on live endpoint** | The new frontend has a typed waitlist client but no call site was found in current page code. Keep data in the archive at minimum; retain `/api/waitlist` only if waitlist sign-up remains a required public flow. |
| **Referrals:** `referrers`, `referral_rates`, `referral_payouts` | **Preserve codes/attribution and outstanding ledger; defer portal UI** | Four payout records are all outstanding. Preserve liability/history or settle them with an auditable record before shutdown. Preserve `/r/<code>` behavior for any still-circulating links; confirm whether attribution should remain on new applications. |
| **Campaign/marketing:** `campaign_exclusions`, `campaign_runs`, `retarget_runs`, `newsletter_unsubscribes`, `newsletters`, `platform_events` | **Archive/defer; retain required suppression evidence** | Do not resume pending campaign/retarget jobs. Keep any unsubscribe/complaint evidence required to prevent unwanted email. Platform analytics may be exported to an analytics archive if the owner needs historical reporting. |
| **Sponsorship/expenses:** `sponsors`, `sponsorships`, `sponsor_ledger`, `expenses` | **Archive; do not build in first release** | No rows in the snapshot. Keep the source archive; no live migration or new feature unless scope changes. |

## Route and table relationship checks before ETL

- [ ] Reconcile every `payments.application_id` against both active and deleted applications; report the one non-active match.
- [ ] Reconcile latest application stage per application and per cohort; do not use `applications.current_status` as workflow stage.
- [ ] Map source IDs to target IDs and prove foreign-key coverage for applicants, cohorts, tracks, claims, payments, student IDs, portal records, and external enrollments.
- [ ] Compare source and target payment counts, distinct provider references, currencies, amounts, test flags, and all accepted payment states. Resolve differences before cutover.
- [ ] Report the pending email/scheduled work by application stage, due age, and type; owner approves replay, suppression, or manual follow-up.
- [ ] Preserve existing signed-link and webhook URLs; test old claim links, status links, referral links, Paystack callbacks, email callbacks, and LMS callbacks on the cutover host.
- [ ] Reconcile Discourse/LMS current state with the external systems before creating new sync jobs; preserve blocked/review records for staff action.
- [ ] Run full migration/restore rehearsal, including the target RPO/RTO recovery drill, before authorizing production cutover.

## What this map does not decide

- It does not authorize migrating the raw SQLite file into the live PostgreSQL service. The source DB is a read-only import
  artifact and restricted archive, not a second production writer.
- It does not decide whether the pending dispatches should be resent. Default: hold and do not replay until
  individual categories are proven current and idempotent.
- It does not decide whether existing referral balances are paid out. Default: keep the referral liability ledger and
  support manual reconciliation; do not erase or invent payments.
- It does not prove the Azure VNet, Cloudflare Tunnel location, Blob configuration, or Coolify VM placement. Those are
  still read-only infrastructure audit items.
- It does not delete or modify legacy data.

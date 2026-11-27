# ProTech Rise full-stack replacement — design proposal

> **Historical (marked 27 Nov 2026): superseded by platform ADR-0009** (`docs/adr/0009-platform-hostname-and-cookie-model.md` in `OctoberCoder/protechrise-platform`). Signed-in pages, admin and the backend now live in the platform repo, which is the source of truth. Kept for the record; do not plan work from this file.

**Status: Draft for review; not approved.** This document describes a target architecture only. It does not authorize
infrastructure changes, data migration, or production cutover.

## Intent

Replace the legacy public site and `waitlist-api` as one product cutover, while preserving current applicant and payment
records and replacing the staff workflows required to operate the first release. Keep the initial product scope small;
defer unused legacy capabilities without discarding their records or unresolved obligations.

This is based on source-code review and the user-provided count-only inventory of
`waitlist-2026-11-13.db` (`PRAGMA quick_check=ok`). No production records or secrets were inspected.

## Decisions made in this discussion

- Cut over the public website and backend together, after rehearsals; do not run old and new systems as dual writers.
- Use PostgreSQL, not SQLite, for the new backend.
- The owner approved the replacement's two-VM target:
  1. A **new, dedicated UK/EU Azure VM** hosts the Coolify control plane and the web/API/worker production runtime.
  2. A separate UK/EU Azure VM hosts a Coolify-managed PostgreSQL service.
  The existing East US Coolify VM remains for legacy/homelab during transition, so three VMs may exist temporarily.
  Move the legacy SQLite archive to UK/EU before retaining it.
- Keep the database private to the application over Azure networking; do not expose TCP 5432 publicly.
- Database recovery targets: **RPO ≤15 minutes** and **RTO ≤4 hours**. These targets are to be demonstrated in restore
  rehearsals, not assumed from a configured backup schedule.
- The owner's UK/EU residency target covers **application processing and logs as well as database storage and backups**.
  Provisioning should be **region-agnostic within an explicit, legally approved UK/EU allowlist**; do not hardcode one
  region or fall back outside the allowlist. External processor transfers still require validation against applicable
  Nigerian data-protection requirements before provisioning.
- The product owner is accountable for database operations; routine backup, monitoring, and restore-validation work
  should be automated rather than manual.
- An additional HA/standby application VM is a future option, not part of this two-VM first deployment.
- First-release scope: public application intake, both cohort application/payment flows, applicant status and claims,
  pre-class portal/LMS handoff, core staff operations, and essential transactional messaging.
- Sponsors, expenses, newsletters, retargeting, and advanced marketing tools are deferred as features. Their required
  historical data and any outstanding obligations must still be preserved or explicitly resolved.

## Current evidence and migration implications

The companion table-by-table route/data disposition draft is
[`2026-11-14-backend-migration-map.md`](2026-11-14-backend-migration-map.md). All dispositions remain tentative until
the owner reviews them and the import is rehearsed.

The companion visual is [`2026-11-14-proposed-architecture-diagram.html`](2026-11-14-proposed-architecture-diagram.html).

### Relationship to the earlier resilience plan

The architecture in `waitlist-api/docs/resilient-infrastructure-plan.md` is historical planning context, marked “planned,
not started.” Its SQLite-first migration sequence, Redis dependency, multi-app-node/standby topology, automatic database
failover target, and 10–20k burst sizing are **superseded for this replacement by the current two-VM target and the
owner-confirmed database RPO/RTO**. Do not execute that older sequence in parallel with this design.

The owner confirmed that the replacement should keep the older plan's UK/EU production data-location target, including
application processing and logs. The Nigerian data-protection question remains a legal validation gate; exact Azure
regions, backup locations, and external processor terms must be confirmed before provisioning.

### Region-flexible deployment

No Azure region constants were found in the new web source or legacy backend domain code; region placement is an
infrastructure concern, not a reason to rewrite applicant/business logic. Parameterize Azure location in deployment
configuration and use an explicit UK/EU region allowlist approved for data residency. At deployment time, preflight each
candidate for the required VM SKU, quota, zone/storage availability, VNet capabilities, and backup destination. Select
an eligible region from the allowlist or fail with a clear reason—never silently fall back to the US or another
unapproved location.

For each deployment, place app/Coolify, PostgreSQL, and backup storage in an approved nearby region/region pair. This
provides placement flexibility, **not automatic live failover**: after PostgreSQL accepts production writes, moving
regions requires replication or a rehearsed restore/reconciliation. The existing two-VM design does not include a
cross-region standby.

Snapshot row counts were removed from this file on 27 Nov 2026 (review of web #225), so live record counts are kept in one place: the platform repo's import docs (`docs/import/`) and its ETL dry-run reports.

The legacy database is reported at roughly 2.3 GB. The row counts alone do not imply that all old email payloads and
campaign data belong in the new live database. The migration must map required operational records and retain the
verified source database as a restricted, read-only archive.

## Infrastructure inventory (removed)

The read-only Coolify and Azure inventory taken on 2026-11-14 (host, network, resource group, quota and storage details) was removed on 27 Nov 2026 (review of web #225). Infrastructure facts are tracked in the platform repo (issues #522 and #526-#528). In summary: the current Coolify host is in East US and also runs unrelated homelab services, and the existing backup storage is UK South, locally redundant only.

**Residency consequence:** the current application/Coolify VM is in East US, so it is not the production app host for
this target. To keep the two-VM topology, provision or relocate VM 1 (Coolify control plane + web/API/worker) into an
approved UK/EU region, and place VM 2/PostgreSQL nearby in an approved UK/EU region. Rehome the Tunnel connector and
routes to that app host. The existing East US VM may be shared with unrelated services; confirm its dependencies before
any move. The existing West Europe CI VM is not assumed to be available for production.

The current recommendation is a **new, dedicated UK/EU Coolify+app VM** for the replacement, plus the separate UK/EU
PostgreSQL VM. Keep the existing East US Coolify host for legacy/homelab workloads during transition rather than moving
all unrelated services. This is a two-VM production footprint for the new product, with a temporary third VM while the
old system remains live. Confirm the new Coolify control plane, Tunnel connector, logs, and support tooling remain in
the approved region; remove production applicant data from the East US host after cutover/retention approval.

This target does not itself change the current legacy system's location. The legacy app and its SQLite source are
currently on the East US Coolify host; if the UK/EU requirement applies immediately to existing applicants (rather than
to the replacement at go-live), that is a separate, urgent compliance decision and the proposed big-bang schedule may
not be sufficient.

The SQLite source snapshot is currently on the East US production host; the import, temporary ETL copies, and retained
archive also need a compliant, encrypted UK/EU transfer/retention plan. Cloudflare, Paystack, email, LMS, and Discourse
remain external processors and require a residency/transfer review; physical colocation is not assumed. Confirm whether
the 4-hour RTO covers a VM failure only or a full UK/EU region failure—the existing UK South LRS backup account does not
protect against region loss.

## Proposed architecture

### Azure VM 1 — Coolify control plane and application runtime

- Coolify management/control-plane container.
- Next.js web app.
- New modular backend API.
- Background worker from the same backend codebase.
- Cloudflare Tunnel connector and Coolify proxy, provided the ingress audit confirms this is the correct target.
- The control plane is not in the application request path. A Coolify control-plane process outage should not stop
  healthy deployed containers.

The VM remains a single failure domain for the web app, API, worker, and likely the Tunnel connector. If this VM fails,
the site is unavailable even though PostgreSQL is on another VM. This design isolates the database; it does not provide
application-host high availability.

### Azure VM 2 — production database

- PostgreSQL deployed as a Coolify database resource on a separate server.
- Persistent Azure disk for the PostgreSQL data directory, distinct from the VM OS disk.
- Private network connection from VM 1 to VM 2, TLS verified by the client, and network rules allowing only the required
  application/management traffic.
- No public database port.
- Coolify's internal connection URL is only for services on the same destination network; for this separate VM, use a
  private VNet address/DNS name and SSL configuration.

This is self-managed PostgreSQL, not Azure Database for PostgreSQL. We own PostgreSQL/OS patching, disk capacity,
monitoring, recovery automation, and database failover.

### Data and background work

- PostgreSQL is the single source of truth for new applications and payment state.
- API and worker use one transactional database. A durable outbox/job table and idempotency keys handle email, webhooks,
  payment recovery, reminders, and LMS/community synchronization. No Redis is proposed for the first release.
- The Next.js app proxies browser API requests to the API so session cookies remain same-origin. Provider webhooks must
  reach signature-verifying backend routes without losing the original request body.
- Existing Paystack, email, third-party LMS, and Discourse services remain external integrations; their credentials
  stay server-side.

## Automated PostgreSQL operations and recovery

The product owner is accountable for the database, but should not have to remember to take backups or manually check
whether they succeeded. Coolify's built-in scheduled PostgreSQL backup uses `pg_dump`/`pg_dumpall` and can upload dumps
to supported remote storage. That is useful as a logical backup, but a scheduled dump alone is not point-in-time
recovery and cannot guarantee a 15-minute RPO.

Proposed automated operating model:

1. **Back up continuously:** use a PostgreSQL-aware tool such as pgBackRest for scheduled base backups and continuous
   WAL archiving to storage outside VM 2. pgBackRest supports Azure Blob repositories; validate the selected version,
   container deployment, permissions, retention, and restore path before adoption. Coolify's scheduled `pg_dump` can
   remain as a secondary logical export, not the sole recovery mechanism.
2. **Monitor and alert automatically:** check database health, free disk, backup completion, WAL archive lag, and
   backup-store availability. Alert the owner before archive lag reaches the 15-minute RPO or disk pressure threatens
   writes. Exact thresholds and alert destination remain to be configured.
3. **Exercise restores automatically:** on a schedule, restore a recent backup plus WAL into an isolated disposable
   PostgreSQL environment, run integrity and application smoke checks, record the measured restore time, then destroy
   the test environment. The drill must not send real email, call payment providers, or connect to production LMS/
   community systems.
4. **Automate recovery preparation:** maintain a repeatable procedure to create/replace VM 2, restore to a selected
   point, and reconnect the application using a stable private database endpoint. Production failover/restore must still
   require explicit owner approval; automation must not overwrite production data on its own.
5. **Automate safe maintenance:** apply tested OS/security and PostgreSQL minor updates through a controlled deployment
   process with health checks and a maintenance window. Major-version upgrades require a separately rehearsed migration
   and explicit approval.
6. **Protect the control plane too:** back up Coolify configuration/database separately. Recovering PostgreSQL does not
   recover the Coolify control plane, app host, or Cloudflare Tunnel configuration.

The acceptance gate is a successful restore rehearsal proving **RPO ≤15 minutes and RTO ≤4 hours**. If the rehearsal
misses either target, improve the automation or add a standby/managed database before production cutover. An automated
backup-success alert is not a substitute for a restore test.

The chosen WAL archiving tool, backup frequency/retention, disk size, Azure region, and monthly budget remain open
design details. A separate database VM is not an automatic standby and does not provide zero-downtime failover.

## Migration and big-bang cutover

1. **Inventory and mapping:** reconcile the payment linked to no active application; check soft-deleted applications;
   classify pending email dispatches, scheduled jobs, checkout attempts, and referral payouts.
2. **Build the import:** use a repeatable, idempotent ETL from a consistent SQLite snapshot into a fresh PostgreSQL
   database. Preserve applicant IDs where appropriate, status/policy history, payment provenance, claim tokens/windows,
   student IDs, portal completion/consent, staff role/audit evidence, and necessary LMS/community state.
3. **Rehearse:** restore a verified snapshot into an isolated environment, run the import, compare source/target counts
   and financial totals, verify live claim links and webhook deduplication, and run applicant/admin browser journeys.
   Do not use production payment keys or real recipients in rehearsal.
4. **Quiesce:** during the approved cutover window, stop legacy business writes and queue dispatch. Ensure provider
   callbacks are either durably buffered/retried or forwarded to the new signed-webhook receiver while importing.
5. **Final snapshot/import:** create and verify a consistent final snapshot, import it, reconcile all required ledgers
   and queues, and only then route traffic to the new app/API.
6. **Retain:** preserve the old SQLite snapshot and migration report as read-only records. Do not remove old volumes or
   backups as part of cutover.

### Rollback rule

Before the new system accepts writes, routing can return to the untouched legacy system. After the first new write,
switching back to the stale SQLite database would lose applications/payments. Recovery must then be a forward fix or a
tested reconciliation/reverse-import. This limitation and the manual recovery steps must be approved before cutover.

## Approaches considered

| Approach | Decision | Reason |
|---|---|---|
| Coolify-managed PostgreSQL on the same VM as the web/API | Rejected | Shares the app host failure domain and its CPU/disk contention. |
| Coolify-managed PostgreSQL on a dedicated Azure VM | **Current proposal** | Lower cloud sprawl and cost than a separate database PaaS while isolating database files and resource use from the app VM; requires explicit database operations and recovery ownership. |
| Azure Database for PostgreSQL Flexible Server | Alternative | Reduces database patching/backup/failover operations; region, networking, and total cost must be checked against the Coolify host. |

## Audit items to resolve before provisioning

- Treat the prior plan's SQLite-first, Redis, scale-out, and automatic-failover architecture as superseded; retain its
  general safety lessons (recoverable backups, restore drills, and no duplicate background work).
- Select the concrete UK/EU regions for VM 1, VM 2, and backups; validate Cloudflare and other processors, migration
  transfer, and log retention against the applicable Nigerian data-protection requirements before provisioning.
- Define the approved UK/EU region allowlist and preflight policy; check regional quota and the exact target SKU
  before creating a VM.
- Confirm whether UK/EU residency applies prospectively to the replacement at cutover or immediately to the live legacy
  system; the legacy app/snapshot is currently in East US.
- Approve the UK/EU app-host transition: create a new dedicated Coolify+app VM and leave the shared East US Coolify host
  for legacy/homelab during cutover, or plan a controlled move of its unrelated services too. Do not repurpose the
  West Europe CI VM without a separate workload/ownership review.
- Confirm Azure region, VM size, VNet/subnet, managed-disk class/capacity, and connectivity from VM 1 to VM 2.
- Confirm where the current Cloudflare Tunnel connector runs and route it to the app/proxy path, not only to Coolify's
  control-plane process.
- Confirm VM 2's OS/disk backup and the chosen PostgreSQL WAL/base-backup tooling and Azure Blob upload path.
- Confirm the alert destination/escalation path, backup retention, Azure Blob access method, and the PostgreSQL
  automation tool/version.
- Agree on budget and availability expectations for single-node PostgreSQL versus a standby or Azure Flexible Server.
- Reconcile the unmatched payment, the pending email dispatches and scheduled jobs, the outstanding referral
  payouts, and the blocked-review LMS events before writing migration rules.
- Define the essential staff-admin screens and the exact legacy URLs, email links, webhooks, and integrations that must
  keep working at cutover.

## Approval boundary

This is a design proposal only. No database, VM, networking rule, DNS route, Coolify resource, or code has been created.
The next gate is review of this design and resolution of the audit items above. Provisioning starts only after explicit
approval of the design and a separate setup plan.

## Sources

- Coolify PostgreSQL resource: https://coolify.io/docs/databases/postgresql
- Coolify control plane/runtime behavior: https://coolify.io/docs/core/how-coolify-works
- Coolify backups and restore requirements: https://coolify.io/docs/databases/backups
- Coolify persistent storage boundaries: https://coolify.io/docs/databases/configuration/persistent-storage
- Azure PostgreSQL backup/PITR concepts: https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore

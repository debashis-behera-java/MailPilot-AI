# Planning — MailPilot AI (Detailed Milestones M0–M12)

For every milestone: objectives, tasks, dependencies, deliverables, acceptance criteria, testing requirements. Status lives in [STATUS.md](STATUS.md); do not implement a milestone without authorization (AGENTS.md rule 12).

---

## M0 — Documentation and Project Foundation ✅ Complete

- **Objectives:** Establish the complete documentation foundation before any application code.
- **Tasks:** Create root files (README, AGENTS, CHANGELOG, CONTRIBUTING, .gitignore); all `docs/` files; GitHub templates; verify file existence, internal links, milestone/status consistency, decision consistency.
- **Dependencies:** None.
- **Deliverables:** This documentation set (25 files). No code, schema, migrations, installs, OAuth config, deployment, or git history changes.
- **Acceptance criteria:** Every requested file exists; links valid; M0 complete / M1–M12 pending everywhere; no application code created.
- **Testing requirements:** Documentation verification only (existence + link + consistency checks) — no test suite exists yet. Recorded in STATUS.md.

## M1 — Repository and Application Setup ✅ Complete

> **Status note (2026-12-09):** M1 is complete. Backend foundation merged via PR #2 (`3506caa` merge; standalone `backend/` package, health endpoint, config/logger/error/validation infrastructure, Prisma **tooling only**, tests, CI — ADR-010) and frontend foundation merged via PR #3 (`115a60c` merge; standalone `frontend/` package, routing/layout shell, runtime-validated API client, health widget, tests). The single `.github/workflows/ci.yml` runs independent backend/frontend jobs (lint, typecheck, tests, build, critical audit). OD-1 is resolved by ADR-011 (two standalone packages; no npm workspaces; no shared-types package). Actual application Prisma models and migrations belong to **M2**; no live database was required for M1 (the health endpoint is dependency-free and was verified with no database). The Express `createApp()` factory is the Vercel-Functions adaptation seam; concrete Vercel adapter wiring remains deployment work in M12.

- **Objectives:** Runnable frontend and backend foundations with Prisma tooling/scaffolding, environment configuration, and consolidated CI — with **no live PostgreSQL requirement in M1**. Application database models, migrations, and real database integration begin in M2.
- **Tasks:**
  - Initialize GitHub repo collaboration (branches per COLLABORATION.md) — *external action, owner-authorized.*
  - Scaffold React+Vite+TS+Tailwind frontend; Node+Express+TS backend structured around a transport-agnostic Express `createApp()` factory — an architecture seam for future Vercel adaptation (the concrete Vercel Function adapter implementation is M12 deployment work and is **not** implemented in M1); two-package layout per OD-1 (ADR-011).
  - Prisma project setup as **tooling only** in M1 (generator + datasource, shared Prisma client module, `.env.example` placeholders; **no application models or migrations — those begin in M2** against the owner-created development PostgreSQL database).
  - `GET /api/v1/health`; config/env validation (fail-fast); structured logger with redaction; error-envelope middleware; CORS allowlist scaffolding.
  - Test runner (Vitest) + CI (build, typecheck, lint, tests, `npm audit`) for both apps in the single consolidated workflow.
- **Dependencies:** M0. Owner authorization to scaffold/install.
- **Deliverables:** Building frontend/backend skeletons (`frontend/` + `backend/` standalone packages per ADR-011); documented local-dev commands in README; CI pipeline; OD-1 ADR (ADR-011, with backend details in ADR-010).
- **Acceptance criteria:** Fresh clone → install → dev servers run; `/health` returns ok; typecheck/lint/test commands pass in CI; no secrets in repo. **Verified 2026-12-09:** backend lint ✅ typecheck ✅ tests 25/25 ✅ build ✅; frontend lint ✅ typecheck ✅ tests 45/45 ✅ build ✅ audit ✅ 0 criticals; live smoke both servers together (frontend loads, health ok, widget "Backend: OK (ok)", unavailable state with backend stopped, clean shutdown); consolidated CI green on the merged head.
- **Testing requirements:** Smoke tests (health endpoint, runner sanity, a trivial unit test wired end-to-end). **Met:** backend API smoke tests (Supertest) + frontend client/component/routing tests + live two-server smoke.

## M-OSS — Open Source Readiness ✅ Complete (unnumbered, between M1 and M2)

> **Status note (2026-12-18):** M-OSS is complete. It is an unnumbered milestone between M1 and M2; it does not renumber M0–M12. PR-A (licensing, PR #5, merged `c2612a7`), PR-B (maintainer-led contribution workflow, PR #6, merged `b1951d6`), and PR-C (this planning/maintainer-responsibility record, merged into `develop` in merge commit `cd8a719` from source `b44bbe5`) satisfy all acceptance criteria below, verified on `develop` 2026-12-18. Separately, M2.1 PostgreSQL/Prisma configuration (PR #7 head `084449e`, formally approved by `soubhagya-behera`) is merged into `develop` at `084449e` (earlier synchronization with `develop` at `b1951d6` was through merge commit `04c3a8f`). No M2.2, M2.3, or authentication implementation has started. The deferred formal Code of Conduct/root security-reporting policy are not M-OSS completion criteria.

- **Objectives:** Make the repository legitimately ready for external contributions under the confirmed stack: an explicit permissive license, a maintainer-led issue-first contribution process, and a single consistent planning record — without introducing community processes or contact channels the project cannot yet operate.
- **Tasks:**
  - **PR-A — Licensing (PR #5, merged `c2612a7`):** adopt Apache License 2.0 as root `LICENSE`, record ADR-012 in [DECISIONS.md](DECISIONS.md) (OD-9 resolved; each contributor retains copyright in their own original contributions; no `NOTICE` initially; no CLA/DCO).
  - **PR-B — Maintainer-led workflow (PR #6, merged `b1951d6`):** document in [CONTRIBUTING.md](../CONTRIBUTING.md) (cross-referenced from [README.md](../README.md)) that Debashis and Soubhagya are the two primary maintainers controlling roadmap, priorities, architecture, and development decisions; external contributors propose work through an issue first and must receive explicit maintainer approval before implementation; a maintainer confirms scope and may assign the task; approved work lands via a focused PR targeting `develop` for maintainer-controlled review, approval, and merging (author never self-approves; no automatic merge).
  - **PR-C — Planning/maintainer-responsibility consolidation (merged into `develop` in `cd8a719`):** record M-OSS in this file and [ROADMAP.md](ROADMAP.md), correct [STATUS.md](STATUS.md) to the merged PR #5/PR #6/PR #7 reality, cross-reference the issue-first rule from [COLLABORATION.md](COLLABORATION.md) §6, and record the change accurately in [CHANGELOG.md](../CHANGELOG.md).
- **Dependencies:** M1. Maintainer agreement on the issue-first workflow (PR-B) before PR-C records it. No application code, dependency, CI, database, or deployment dependency.
- **Deliverables:** Root `LICENSE` (Apache-2.0) + ADR-012; maintainer-led contribution workflow in `CONTRIBUTING.md`/`README.md`; this M-OSS record in `PLANNING.md`/`ROADMAP.md`/`STATUS.md` with `COLLABORATION.md` §6 cross-reference and an accurate `CHANGELOG.md` entry.
- **Acceptance criteria (exactly what completes M-OSS):** all of the following are merged into `develop` and verifiable in the tree — (1) PR-A: `LICENSE` contains the Apache-2.0 text and ADR-012 records the decision with OD-9 resolved; (2) PR-B: `CONTRIBUTING.md` states the issue-first, prior-explicit-approval workflow, maintainer scope/assignment control, and maintainer-controlled review/merge, and `README.md` links to it; (3) PR-C: this section, the `ROADMAP.md` M-OSS row, the corrected `STATUS.md` tracker/current-phase entries, the `COLLABORATION.md` §6 cross-reference, and the `CHANGELOG.md` merged-status wording all agree with each other and with the merged PR #5 (`c2612a7`) and PR #6 (`b1951d6`) records. M-OSS is complete only when (1)–(3) are all merged; it must not be marked complete on PR-A/PR-B alone.
- **Explicitly deferred (not required for M-OSS completion, and not added by M-OSS):** a formal Code of Conduct (to be introduced later, once an established external contributor community and an appropriate reporting process exist) and a formal root security-reporting policy (to be introduced later, once the maintainers choose to publish one under verified Private Vulnerability Reporting). M-OSS publishes no personal email address and invents no project contact channel. Apache-2.0 remains unchanged.
- **Testing requirements:** Documentation verification only: internal-link/anchor checks, milestone-ordering consistency across `PLANNING.md`/`ROADMAP.md`/`STATUS.md`, merged-SHA accuracy, `git diff --check`, and confirmation that `LICENSE`/ADR-012, application code, dependencies, CI, and schema are unchanged. Record results in the PR-C report and `STATUS.md`.

## M2 — Authentication 🔄 In progress (M2.1 merged at `084449e`; M2.2 schema defined — no migrations yet; authentication pending)

> **Sub-slices:** M2.1 PostgreSQL/Prisma configuration (merged, ADR-013) → **M2.2 Prisma schema definition** (`users` + `auth_sessions` in `backend/prisma/schema.prisma` from DATABASE_DESIGN.md; OD-2 resolved by ADR-014, OD-3 by ADR-015; schema validation only — **no migration applied**) → M2.3 migrations (separate authorized slice) → authentication endpoints/UI (later M2 slice).

- **Objectives:** Secure account system + initial Prisma schema/migrations for core tables.
- **Tasks:**
  - Prisma schema from DATABASE_DESIGN.md (+ migrations in dev); `users` first, other tables per need (decisions OD-3 recorded). M2.2 = schema definition only (`users`, `auth_sessions`); M2.3 = migrations.
  - Register/login/logout/me endpoints; password hashing (bcrypt/argon2 — record choice); JWT issuance/verification; JWT delivery + refresh strategy (OD-2 ADR); rate limiting on auth.
  - Frontend auth pages (register/login), session handling, protected-route shell, dashboard placeholder.
- **Dependencies:** M1.
- **Deliverables:** Working auth API+UI; initial migrations; isolation-ready query conventions (owner scoping helpers).
- **Acceptance criteria:** Register→login→me works; wrong password/unknown email → generic 401; hashes never exposed; auth rate-limited; expired JWT rejected.
- **Testing requirements:** Auth unit/integration/API tests; DB constraint tests (users.email unique); middleware rejection tests. (TESTING_STRATEGY §2–4.)

## M3 — Gmail OAuth Integration ⬜ Pending

- **Objectives:** Per-user Gmail connection with encrypted token storage and refresh.
- **Tasks:**
  - Google Cloud project guidance + env-based config (no real secrets in repo); auth-url/callback/status/disconnect endpoints; CSRF state handling.
  - Token encryption service (AES-GCM, versioned key — SECURITY.md §2); refresh-on-expiry in a Gmail client service; scope list finalized (OD-4 ADR).
  - Frontend "Connect Gmail" flow + connection status UI.
- **Dependencies:** M2. Google Cloud test project available to developers.
- **Deliverables:** Connect/disconnect working against a test Google account; ciphertext-only tokens in DB; clear errors for revoked/expired connections.
- **Acceptance criteria:** Connect completes round-trip; tokens decrypt-roundtrip server-side only; disconnect deletes tokens and blocks sends; state mismatch rejected.
- **Testing requirements:** OAuth suite with mocked Google endpoints (§5): state, encryption-at-rest, refresh, invalid-grant handling, disconnect. No real credentials in tests.

## M4 — Recruiter Management and CSV Import ⬜ Pending

- **Objectives:** Owner-scoped recruiter CRUD + robust CSV import.
- **Tasks:**
  - Recruiter CRUD endpoints + UI (list/search/pagination); normalization + per-user email uniqueness.
  - CSV import: header mapping, per-row validation + report (imported/duplicates/errors), size/row limits, transactionality; suppression flagging display.
- **Dependencies:** M2 (Prisma schema for recruiters in M2 or M4 migration).
- **Deliverables:** Import flow end-to-end with a sample (synthetic) CSV in tests/docs; recruiter management UI.
- **Acceptance criteria:** Valid rows import; duplicates (in-file + existing) reported not duplicated; invalid rows reported with row numbers; cross-user access 404; oversized/bad files rejected.
- **Testing requirements:** Import tests (valid/dup/invalid/large/malformed), CRUD + isolation API tests (§3).

## M5 — Resume Management ⬜ Pending

- **Objectives:** Owner-only resume upload/storage lifecycle.
- **Tasks:**
  - Upload endpoint/UI with type (PDF MVP) + size validation and magic-byte checks; storage backend decision (OD-7; outside git, server-generated keys).
  - List/download (authorized)/delete with in-use protection rule; metadata model per DATABASE_DESIGN.
- **Dependencies:** M2.
- **Deliverables:** Resume CRUD working against chosen storage; downloads owner-only.
- **Acceptance criteria:** Valid PDF uploads/lists/downloads for owner; wrong type/oversize rejected; non-owner download 404; delete blocked when in use per rule.
- **Testing requirements:** Upload validation + storage/ownership integration tests; traversal/oversize abuse cases (§8).

## M6 — Email Template Management ⬜ Pending

- **Objectives:** Reusable per-user templates with a defined placeholder vocabulary.
- **Tasks:**
  - Template CRUD endpoints + UI; subject/body validation; in-use delete protection.
  - Placeholder vocabulary + renderer (pure service): known placeholders only, missing values = render failure (never raw send); preview rendering in UI if scoped.
- **Dependencies:** M2 (M4 not strictly required, but sequencing after M4 keeps recruiter fields meaningful for placeholders).
- **Deliverables:** Template CRUD + renderer with tests; vocabulary documented in API_DOCUMENTATION update.
- **Acceptance criteria:** CRUD owner-scoped; renderer substitutes known fields and fails loudly on missing/unknown; templates usable by M7.
- **Testing requirements:** Renderer unit tests (all placeholders, missing, unknown, unicode), CRUD/isolation API tests.

## M7 — Campaign Management ⬜ Pending

- **Objectives:** Campaign CRUD + lifecycle + suppression-aware recipient/queue materialization.
- **Tasks:**
  - Campaign create/list/detail/edit-draft endpoints + UI; ownership validation of template/resume/recruiters; interval validation.
  - Lifecycle endpoints start/pause/resume/cancel with state-machine guards (409 on illegal transitions); transactional materialization of `campaign_recipients` + `email_queue` with `dedupe_key`s and interval-spaced `scheduled_at`.
  - Suppression exclusions reported in creation response/UI; suppression list manual CRUD endpoints/UI (manual opt-outs).
- **Dependencies:** M2–M6 (template, resume, recruiters resolvable). Queue *processing* is M8 — M7 materializes rows.
- **Deliverables:** Campaigns manageable end-to-end through lifecycle states (sending itself arrives M8/M9); creation summary counts.
- **Acceptance criteria:** Creation is atomic (no partial campaigns); suppressed excluded+reported; illegal transitions rejected; pause/resume/cancel state rules enforced; cross-user campaign access 404.
- **Testing requirements:** Materialization/integration tests, lifecycle transition matrix tests, suppression-exclusion tests, isolation tests.

## M8 — Scheduling and Queue Processing ⬜ Pending (no sending yet — processor with mocked/pluggable sender)

- **Objectives:** Reliable DB-backed queue drained by scheduled invocations.
- **Tasks:**
  - `processDueJobs` service: atomic claim (lock/lease), lease-expiry reclaim, per-row isolation, attempts/backoff, quota-deferral hook, campaign-active check, completion detection.
  - `POST /internal/process-due-jobs` with `CRON_SECRET` (constant-time compare); batch/lease/attempt parameters finalized (OD-5) with tests.
  - Scheduler wiring: verify Vercel Cron plan limits (OD-6) → Vercel Cron or external scheduler; document verified cadence/limits in DEPLOYMENT.md.
  - Sender boundary: processor calls a `MailSender` interface (real Gmail in M9; test double in M8 tests).
- **Dependencies:** M7. Verified hosting-plan info (official docs) for cadence decision.
- **Deliverables:** Processor endpoint processing due rows against a fake sender; scheduler ticking in dev/preview; OD-5/OD-6 records.
- **Acceptance criteria:** Due rows (and only due rows of active campaigns) claimed once under concurrency; crashes lease-recover; retries back off and cap; pause/cancel respected; secret-gated endpoint.
- **Testing requirements:** Full queue/scheduling suites (§6–7) incl. concurrency/idempotency/lease-recovery tests with fake sender+Gmail double.

## M9 — Gmail Sending Integration ⬜ Pending

- **Objectives:** Real personalized sends via Gmail API with CV attachment.
- **Tasks:**
  - Gmail `messages.send` implementation behind `MailSender`: raw message construction (headers, encoding), placeholder personalization, resume attachment (size-sane), message/thread id capture.
  - Token refresh integration (M3 service), pre-send suppression re-check, error mapping: quota→defer, auth→defer+prompt, invalid-recipient→bounce path hook, transient→retry.
  - Manual smoke against a developer test account (documented procedure, never in CI with real credentials).
- **Dependencies:** M3 (OAuth/tokens), M8 (processor), M5/M6 (assets/rendering).
- **Deliverables:** End-to-end scheduled send to a test inbox; outcomes recorded (ids, logs); quota behaviour verified manually + by unit/integration doubles.
- **Acceptance criteria:** Personalized message with attachment arrives; placeholders never raw; failures map to correct processor states (no fake "sent"); quota errors defer.
- **Testing requirements:** Sender unit/integration tests with mocked Gmail (message construction, attachment, every error mapping); processor+sender integration; manual smoke checklist recorded.

## M10 — Delivery Tracking and Reply Detection ⬜ Pending

- **Objectives:** Honest per-recipient outcomes + campaign analytics.
- **Tasks:**
  - `email_logs` surfacing (per-recipient history in UI/API); recipient status views; campaign analytics endpoint/UI (counts only).
  - Bounce detection → `bounced` status + automatic suppression; reply detection pass (thread-based polling per SYSTEM_DESIGN §9) → `replied`+timestamp; limitations documented in UI copy (no placement promises).
  - "Retry failed" manual action decision (implement only if scoped here — explicit reset semantics); suppression management UI polish.
- **Dependencies:** M9 (message/thread ids), M8 (processor cadence for tracking pass — may share tick or separate invocation).
- **Deliverables:** Analytics + per-recipient statuses trustworthy; bounce→suppression automatic; reply detection best-effort with documented limits.
- **Acceptance criteria:** Analytics counts match recipient statuses/logs; bounced addresses suppressed and excluded henceforth; detected replies marked with timestamps; unknown states shown as unknown.
- **Testing requirements:** Tracking integration tests with mocked Gmail threads (reply/bounce/none cases), analytics-count tests, suppression-automation tests.

## M11 — Security Hardening and Testing ⬜ Pending

- **Objectives:** Dedicated hardening + full regression; close security debt.
- **Tasks:**
  - Run/extend security suite (§8): isolation across every resource, encryption-at-rest, log-redaction scan, upload abuse, rate limits, processor-secret tests.
  - CORS/headers/CSP finalization for production domains; dependency audit gates; authz review of every endpoint vs API_DOCUMENTATION.
  - Performance sanity (queue claim under load in test), accessibility basics check, error-path UX review.
- **Dependencies:** M10 (all features present to harden).
- **Deliverables:** Hardening report in PRs/STATUS; all critical/high findings fixed or explicitly risk-accepted by owners; CI security gates green.
- **Acceptance criteria:** Security suite green; no critical audit vulns; no plaintext secrets anywhere (repo scan); redaction verified.
- **Testing requirements:** The §8 suite itself + full regression (unit/integration/API/DB/OAuth/queue/scheduling/E2E).

## M12 — Production Deployment ⬜ Pending

- **Objectives:** Verified production go-live per DEPLOYMENT.md.
- **Tasks:**
  - Choose/verify managed Postgres provider + pooling (OD-8); resume storage production config (OD-7); finalize env vars per environment.
  - Google Cloud production setup: consent-screen publishing/verification (token-lifetime rules), production redirect URIs (owner actions — never agents inventing credentials).
  - Scheduler final wiring from *verified* plan limits (OD-6 closure): Vercel Cron or external; document limits + date verified.
  - Execute production checklist (DEPLOYMENT.md §8) incl. backup-before-migrate, smoke tests (login→connect→campaign→send→pause/resume), rollback rehearsal note.
  - Update README setup/ops, CHANGELOG first release (`0.1.0` candidate), STATUS.
- **Dependencies:** M11. Owner-held credentials/accounts (Google Cloud, Vercel, DB provider) — humans perform/authorize these steps.
- **Deliverables:** Production URL live; ops runbook notes (limits verified, rollback); release changelog entry.
- **Acceptance criteria:** Checklist fully green; smoke journey passes in production; rollback path documented; no unverified limit asserted in docs.
- **Testing requirements:** Production smoke suite (non-destructive), health/log verification, scheduler-tick observation. (Full suites already gated in M11/CI.)

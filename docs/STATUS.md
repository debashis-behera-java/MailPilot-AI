# Project Status — MailPilot AI (Live Tracker)

> **Read this first when resuming work** (after README.md and AGENTS.md). Update this file after every completed task (AGENTS.md rule 6). Never mark incomplete work complete.

- **Last updated:** 2026-12-10
- **Current milestone:** M-OSS (Open Source Readiness) 🔄 **in progress** — unnumbered milestone between M1 and M2. M1 is complete (see Completed Work). **M2 (Authentication) is the next numbered milestone and remains pending until M-OSS is completed and the owner authorizes M2** (OD-2/OD-3 decisions first).
- **Current phase:** M-OSS PR-A licensing review on branch `docs/m-oss-licensing` (PR #5 targeting `develop`); PR #1 (mandatory PR workflow), PR #2 (M1 backend foundation), PR #3 (M1 frontend foundation), and PR #4 (M1 integration consolidation, merged `bdf22ae`) are all merged. M-OSS is **not** complete (PR-B/PR-C pending); M2 has not started.
- **Overall progress:** 2 of 13 milestones complete (M0, M1); M2–M12 pending. Application code: runnable frontend + backend foundations with a verified live health integration — no auth, Gmail, campaigns, database models, or deployment yet (M2+).

## Milestone Tracker

| Milestone | Title | Status |
|---|---|---|
| M0 | Documentation and project foundation | ✅ Complete |
| M1 | Repository and application setup | ✅ Complete (backend PR #2 + frontend PR #3 merged; integration consolidation PR #4 merged `bdf22ae`) |
| M2 | Authentication | ⬜ Pending |
| M3 | Gmail OAuth integration | ⬜ Pending |
| M4 | Recruiter management and CSV import | ⬜ Pending |
| M5 | Resume management | ⬜ Pending |
| M6 | Email template management | ⬜ Pending |
| M7 | Campaign management | ⬜ Pending |
| M8 | Scheduling and queue processing | ⬜ Pending |
| M9 | Gmail sending integration | ⬜ Pending |
| M10 | Delivery tracking and reply detection | ⬜ Pending |
| M11 | Security hardening and testing | ⬜ Pending |
| M12 | Production deployment | ⬜ Pending |

## Completed Work

- **2026-12-09 — M0 complete:** Documentation foundation created and verified:
  - Root: `README.md`, `AGENTS.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `.gitignore`
  - Docs (16): `PROJECT_OVERVIEW`, `REQUIREMENTS`, `ARCHITECTURE`, `SYSTEM_DESIGN`, `DATABASE_DESIGN`, `API_DOCUMENTATION`, `SECURITY`, `EMAIL_DELIVERABILITY`, `DEPLOYMENT`, `TESTING_STRATEGY`, `COLLABORATION`, `DEVELOPMENT_GUIDELINES`, `DECISIONS`, `ROADMAP`, `PLANNING`, `STATUS` (all under `docs/`)
  - GitHub templates: `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/bug_report.md`, `.github/ISSUE_TEMPLATE/feature_request.md`, `.github/ISSUE_TEMPLATE/task.md`
  - Confirmed stack + ADRs (DECISIONS.md ADR-001…009), planned DB schema design, planned API contract, flows, security/deliverability/deployment/testing/collaboration guidance, milestone plan with acceptance criteria.
  - Verification: file existence, internal-link validity, milestone/status consistency, and decision-consistency checks run at creation (see task report). No application code, installs, schema/migrations, OAuth config, or deployment were made.
- **2026-12-09 — Mandatory Pull Request workflow mandated:** Documentation updated (`AGENTS.md`, `CONTRIBUTING.md`, `docs/COLLABORATION.md`, `docs/DEVELOPMENT_GUIDELINES.md`, `.github/PULL_REQUEST_TEMPLATE.md`) to enforce PR-only development — no direct pushes/commits to `main`/`develop`, no force-push, topic branches (`feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`) → PR targeting `develop` (release PRs only to `main`), review requested from `soubhagya-behera`, never auto-merged. Submitted on branch `docs/mandatory-pr-workflow` for PR review targeting `develop` (PR #1 created; review requested from `soubhagya-behera` — submitted and verified, then she requested changes, so **approval remains pending**). Review feedback addressed on the same branch: symmetric Debashish (`debashis-behera-java`) ↔ Soubhagya (`soubhagya-behera`) reviewer policy, documented-policy vs GitHub-enforced branch-protection wording (enforcement **unverified**), and the nine-step (AGENTS.md) vs sixteen-step (COLLABORATION.md) workflow distinction.
- **2026-12-09 — GitHub connection published:** Local repository initialized (`main`), remote `origin` set to `https://github.com/debashis-behera-java/MailPilot-AI.git`, initial commit `docs: initialize MailPilot AI project foundation (M0)` pushed to `origin/main`, and `develop` created from `main` and pushed to `origin/develop` (local tracking configured). Verified on GitHub: both branches present, all 25 documentation files published, `README.md`/`AGENTS.md` present, and this file shows M0 complete with M1–M12 pending. No application code was introduced.

- **2026-12-09 — M1 backend review corrections (PR #2):** Addressed independent backend review feedback on `feat/m1-backend-foundation` (no M2+ work): raw exception messages are no longer logged (`errorHandler`, `index` log safe error names/categories + correlation id only); logger redaction normalized so `databaseUrl`/`x-api-key` are covered, circular metadata is handled, and reserved entry fields cannot be overwritten; `validate` no longer assigns to Express 4's getter-backed `req.query` (own data property via `Object.defineProperty`); `requestLogger` now runs before `express.json` so malformed-JSON requests are correlated and carry `x-request-id`; an explicit `ALLOWED_ORIGINS` is required in production. Added regression tests (secret-leak logging, query/params validation, malformed-JSON correlation, key-normalization/circular/reserved-key redaction, production origins). Local verification: lint ✅, typecheck ✅, tests 25/25 ✅, build ✅, `npm audit --audit-level=critical` ✅ (same 4 high in the Prisma CLI tooling chain — ADR-010).
- **2026-12-09 — M1 backend foundation implemented (PR pending review):** Standalone `backend/` package (Node 20 + Express 4 + TypeScript strict ESM): `createApp()` factory, `GET /api/v1/health`, zod env config (fail-fast in production), structured JSON logger with secret redaction, centralized error envelope, CORS allowlist, `validate` middleware, graceful shutdown, Prisma tooling-only schema (no models — M2), `.env.example` placeholders, Vitest+Supertest suite (16 tests), ESLint, GitHub CI workflow. Local validation: lint ✅, typecheck ✅, tests 16/16 ✅, build ✅, built-server health smoke ✅, `npm audit --audit-level=critical` ✅ (4 high remain in the Prisma CLI tooling chain — see ADR-010). Frontend scaffold is the remaining M1 item, so M1 is **not** marked complete.
- **2026-12-09 — M1 backend foundation merged (PR #2):** Merged to `develop` as merge commit `3506caa` (head `d22d1c2`, including the review-correction commit above). Backend suite at merge: 25/25 tests ✅.
- **2026-12-09 — M1 frontend foundation merged (PR #3):** Merged to `develop` as merge commit `115a60c` (head `2ae7bb8`). Standalone `frontend/` package (React 19 + Vite 6 + TypeScript strict + Tailwind CSS v3 + React Router v7): app shell/layout/routing (Home + catch-all Not Found), runtime-validated API client (whole-request timeout incl. body parsing, caller `AbortSignal` with `REQUEST_ABORTED` vs `REQUEST_TIMEOUT`, envelope + health-shape validation), `HealthStatus` widget with abort-on-cleanup, Vitest + Testing Library suite. Independent-review corrections in `2ae7bb8` (timeout lifecycle, envelope validation, cancellation, CI audit gate, single consolidated `ci.yml` with independent backend/frontend jobs, stale-reference cleanup). Frontend verification at merge: lint ✅, typecheck ✅, tests 45/45 ✅, build ✅, `npm audit --audit-level=critical` ✅ 0 vulnerabilities; consolidated GitHub CI on the merged head: both jobs ✅.
- **2026-12-09 — M1 complete (integration consolidation, PR #4):** Verified the merged application end to end and consolidated shared documentation (PR #4, `docs/m1-integration-consolidation` branch): root README rewritten for the actual two-package layout, OD-1 resolved by ADR-011 (two standalone packages, no npm workspaces, no shared-types package, single CI workflow), PLANNING/ROADMAP/STATUS synchronized, API/architecture/database docs corrected to implemented-vs-planned reality. Acceptance re-verified locally on the merged code: backend lint ✅ typecheck ✅ tests 25/25 ✅ build ✅; frontend lint ✅ typecheck ✅ tests 45/45 ✅ build ✅ audit ✅ 0 critical; live smoke — backend health `{"success":true,"data":{"status":"ok"}}` (also verified with **no** `DATABASE_URL` and no live database: Prisma connects lazily, health is dependency-free), CORS allow-origin for `http://localhost:5173` + `x-request-id` present, 404/400 error envelopes exact, frontend dev server (port 5173) loads and its health widget shows "Backend: OK (ok)" with the backend up and the unavailable alert (no hang) with it stopped. No real database was created or needed for M1 (owner-held PostgreSQL setup precedes M2 schema work). Only then was M1 marked complete; M2 was **not** started.
- **2026-12-10 — M-OSS PR-A licensing implemented (PR #5):** Added the canonical Apache-2.0 text as root `LICENSE` (appendix: Copyright 2026 Debashis Behera and Soubhagya Behera; each contributor retains copyright in their own original contributions — no ownership transfer), recorded the decision in ADR-012 (OD-9 resolved), updated the README License section and CHANGELOG. No `NOTICE` file initially (deferred until attribution/distribution requires it); no CLA/DCO requirement. License text verified against the official Apache source (SHA-256 `CFC7749B96F63BD31C3C42B5C471BF756814053E847C10F3EB003417BC523D30`; identical except for the completed appendix copyright line). M-OSS remaining work (PR-B community/security files, PR-C planning record) has **not** been started; M2 remains pending and was not started.
- **2026-12-10 — M-OSS PR-B community & security documentation implemented (this PR):** Added root `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1, enforcement privately via GitHub involving both maintainers — no invented emails/response-time promises), root `SECURITY.md` (private vulnerability reporting policy; supported = latest `develop` only pre-1.0; cross-linked with technical `docs/SECURITY.md`), external-contributor fork-and-PR guidance in `CONTRIBUTING.md` (setup pointers to README, verified both-apps validation commands, Apache-2.0 contribution terms with contributor copyright retained and no CLA/DCO, symmetric maintainer review with human-only merges), and cross-references in `README.md`. **Verification note:** GitHub Private Vulnerability Reporting was checked via API and is **not yet enabled** (endpoint 404) — `SECURITY.md` wording says maintainers are enabling it as part of the M-OSS launch rather than claiming it is live; owner action to enable remains tracked in this PR's description. Templates were verified unchanged (existing PR/issue templates sufficient). M-OSS is **not** complete (PR-C planning record pending); M2 remains pending and was not started.

## In-Progress Work

- **M-OSS (PR-A merged `c2612a7`; PR-B community/security files in this PR):** PR-C (planning record, maintainer responsibilities, starter issues, `task` label/settings) not started; M2 has not started.

## Pending Work

- M2–M12 in full (see PLANNING.md for tasks/deliverables/acceptance criteria per milestone), starting with M2 after M-OSS completion on owner authorization. (M-OSS itself is the current milestone — see above.)
- Open decisions OD-2…OD-8 (DECISIONS.md) to resolve in their target milestones (M2 auth/enum details, M3 scopes, M5 storage, M8 queue params + scheduler, M12 provider). OD-1 is resolved (ADR-011); OD-9 is resolved (ADR-012, Apache-2.0).

## Known Issues

- Backend `npm audit` reports 4 **high** (0 critical) via the Prisma CLI tooling chain (`@prisma/config` → `effect`/`deepmerge-ts`) — dev/build-time tooling only; Prisma major bump is an M11/M12 hardening candidate (ADR-010). CI critical-audit gates (both apps) are green.
- Frontend `ApiError` does not yet surface the backend `x-request-id` correlation header (minor observability follow-up for a feature milestone; backend logs already carry the id).
- M1 topic branches used the `feat/…` prefix rather than the documented `feature/…` convention; retained as merged — owners to settle the convention going forward (no history rewrite).

## Blockers

- **Authorization:** M1 is complete and merged. M2 must not start until a project owner explicitly authorizes it (AGENTS.md rule 12); the natural first M2 steps are the OD-2 (JWT delivery/refresh) and OD-3 (enum/`updated_at`) decisions.
- **Local database (owner-held, needed for M2):** the owner has PostgreSQL + pgAdmin installed and will create the development database when M2 schema work begins. M1 deliberately required no live database (tooling-only Prisma; health endpoint is dependency-free — verified with no `DATABASE_URL` set and no database listening).
- **External accounts (future):** Google Cloud project, Vercel project, and managed-Postgres provider selection/credentials are owner-held steps needed by M3/M12 — not blockers for M1.

## Open Questions (unresolved — do not invent answers)

1. JWT delivery/storage (httpOnly cookie vs bearer) + refresh strategy → M2 (OD-2).
2. PG enum strategy + `updated_at` mechanism → M2 (OD-3).
3. Gmail OAuth least-privilege scope list → M3 (OD-4).
4. Resume storage backend → M5/M12 (OD-7).
5. Queue parameters (batch, lease, attempts, backoff, resume re-spacing) → M8 (OD-5).
6. Scheduler: Vercel Cron cadence vs external — **requires verifying current plan limits on official docs** → M8/M12 (OD-6). No limit is assumed anywhere in docs.
7. Crash-after-Gmail-accept-before-record residual duplicate risk: mitigations designed (dedupe_key, lease, thread checks); residual risk documented in SYSTEM_DESIGN §8 — final approach confirmed in M8/M9 tests.
8. Managed Postgres provider + pooling mode → M12 (OD-8); verify pooled-endpoint requirements then.
9. Google consent-screen publishing requirements (test-mode user/token-lifetime limits) → verify with Google's current docs in M3/M12; potential launch blocker if unresolved.
10. Antivirus scanning for resume uploads: out of MVP scope (owner-only files); revisit if sharing is added.

## Next Action

1. Merge PR #5 (M-OSS PR-A licensing) after symmetric review (author `debashis-behera-java` → reviewer `soubhagya-behera`); merge is a human action after approval.
2. Owner creates the local development PostgreSQL database (owner-held step; credentials never committed) when ready for M2 schema work.
3. After M-OSS is completed and on explicit owner authorization, start **M2** (authentication + initial Prisma schema/migrations) per PLANNING.md, recording OD-2/OD-3 decisions as ADRs first.
4. **Do not** configure Gmail OAuth or deploy outside their milestones (M3/M12).

## How to Update This File

After completing work: move items between Completed/In-progress/Pending, update the milestone table, known issues/blockers/open questions, overall progress, next action, and the **Last updated** date. Keep entries dated and factual — this file is the project's memory for humans and agents alike.

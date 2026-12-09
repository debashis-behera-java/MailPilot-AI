# Project Status — MailPilot AI (Live Tracker)

> **Read this first when resuming work** (after README.md and AGENTS.md). Update this file after every completed task (AGENTS.md rule 6). Never mark incomplete work complete.

- **Last updated:** 2026-12-09
- **Current milestone:** M1 — Repository and application setup 🔄 **in progress** (backend foundation implemented; frontend scaffold pending)
- **Current phase:** M1 backend foundation on branch `feat/m1-backend-foundation` (PR targeting `develop`); M0 and the mandatory PR workflow (PR #1) are merged.
- **Overall progress:** 1 of 13 milestones complete (M0); M1 in progress. Application code: backend skeleton only (health endpoint + infrastructure) — no auth, Gmail, campaigns, or frontend yet.

## Milestone Tracker

| Milestone | Title | Status |
|---|---|---|
| M0 | Documentation and project foundation | ✅ Complete |
| M1 | Repository and application setup | 🔄 In progress (backend foundation done; frontend scaffold pending) |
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

## In-Progress Work

- **M1** — backend foundation submitted for PR review on `feat/m1-backend-foundation`; frontend scaffold (React+Vite+Tailwind) still to do within M1.

## Pending Work

- M1 remainder (frontend scaffold) and M2–M12 in full (see PLANNING.md for tasks/deliverables/acceptance criteria per milestone).
- Open decisions OD-1…OD-9 (DECISIONS.md) to resolve in their target milestones (M1 layout, M2 auth/enum details, M3 scopes, M5 storage, M8 queue params + scheduler, M12 provider).

## Known Issues

- None in documentation. (Application issues cannot exist yet — no code.)

## Blockers

- **Authorization:** M1 backend foundation was owner-authorized and is implemented (PR pending review). The M1 frontend scaffold remains to be done as the next authorized M1 task; M2+ must not start until M1 is complete (AGENTS.md rule 12).
- **External accounts (future):** Google Cloud project, Vercel project, and managed-Postgres provider selection/credentials are owner-held steps needed by M3/M12 — not blockers for M1/M2.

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
10. Project license → owners, before any public release (OD-9).
11. Antivirus scanning for resume uploads: out of MVP scope (owner-only files); revisit if sharing is added.

## Next Action

1. `soubhagya-behera` reviews the M1 backend-foundation PR (target `develop`); merge is a human action after approval.
2. Next M1 task on its own branch: frontend scaffold (React+Vite+TS+Tailwind) per PLANNING.md M1, completing OD-1 (frontend layout/workspaces). Only then mark M1 complete.
3. **Do not start M2** (auth/schema) until M1 is complete; do not configure Gmail OAuth or deploy outside their milestones.

## How to Update This File

After completing work: move items between Completed/In-progress/Pending, update the milestone table, known issues/blockers/open questions, overall progress, next action, and the **Last updated** date. Keep entries dated and factual — this file is the project's memory for humans and agents alike.

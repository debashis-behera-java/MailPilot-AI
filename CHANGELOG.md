# Changelog

All notable changes to MailPilot AI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> Until the first application release, changes are documentation/process changes only. No application version has been released.

## [Unreleased]

### Added

- **M2.2 Prisma schema definition (branch `feature/m2.2-prisma-schema`, PR targeting
  `develop` — awaiting review, not merged):** first application models in `backend/prisma/schema.prisma` — `users`
  (DATABASE_DESIGN.md §3) and `auth_sessions` (hash-only, revocable refresh sessions),
  with ADR-014 resolving OD-2 (short-lived Bearer access JWT + opaque rotated refresh
  token in an HttpOnly cookie) and ADR-015 resolving OD-3 (native PostgreSQL enums for
  controlled vocabularies, `text` for extensible fields, Prisma `@updatedAt`, ownership
  enforced in application queries/transactions). Schema definition and validation only —
  **no migrations have been created or applied** (migrations are M2.3); no authentication
  endpoints, middleware, or frontend auth are included.
- **M2.1 PostgreSQL/Prisma configuration (merged into `develop` at `084449e`):**
  pooled-runtime `DATABASE_URL` vs migration-only `DIRECT_URL` separation
  (Prisma `directUrl`, ADR-013), validated optional `DIRECT_URL` env handling
  (runtime startup never depends on it), updated `.env.example`. No models or
  migrations yet (M2.2/M2.3); existing singleton client lifecycle and
  dependency-free health endpoint unchanged.
- **M-OSS planning & maintainer-responsibility consolidation (PR-C, merged into
  `develop` in `cd8a719` — M-OSS complete):** added the unnumbered M-OSS record to
  `docs/PLANNING.md` and `docs/ROADMAP.md` (PR-A licensing, PR-B maintainer-led
  workflow, PR-C consolidation, with measurable completion criteria), corrected
  `docs/STATUS.md` to the merged PR #5/PR #6/PR #7 reality, and added an
  issue-first/prior-approval cross-reference in `docs/COLLABORATION.md` §6.
  Documentation only: Apache-2.0 and the deferred formal Code of Conduct /
  root security-reporting policy are unchanged (neither is added).
- **M-OSS maintainer-led contribution workflow (PR-B, PR #6 — merged `b1951d6`):**
  rewritten external-contributor guidance in `CONTRIBUTING.md` for this
  maintainer-led project (Debashis and Soubhagya are the primary maintainers):
  issue-first proposal, explicit maintainer approval before implementation,
  maintainer-confirmed scope (the task may be assigned), then a focused PR
  targeting `develop` for maintainer-controlled review, approval, and merging
  (author never self-approves; no automatic merge). Apache-2.0 terms are
  unchanged: contributors retain copyright in their own contributions and no
  CLA/DCO is required. A formal Code of Conduct and a formal external
  security-reporting policy are **deferred** until appropriate reporting
  channels are established and verified — neither is added by this PR.
  M-OSS was not complete on PR-B alone (see the PR-C entry above, merged into
  `develop` in `cd8a719` — M-OSS complete); M2.1 is merged into `develop` at
  `084449e`.
- **M-OSS licensing (PR-A):** adopted the Apache License, Version 2.0 — added the
  canonical license text as root `LICENSE` (© 2026 Debashis Behera and Soubhagya
  Behera; each contributor retains copyright in their own contributions) and
  documented the decision in ADR-012. No `NOTICE` file initially (deferred); no
  CLA/DCO requirement.
- **M1 complete — repository and application setup** (PR #1 mandatory PR workflow;
  PR #2 backend foundation, merged `3506caa`; PR #3 frontend foundation, merged
  `115a60c`; integration consolidation in this change):
  - Backend (`backend/`): Express + TypeScript skeleton, `GET /api/v1/health`,
    validated config, redacting JSON logger, error envelopes, CORS allowlist,
    request validation, graceful shutdown, Prisma tooling only (no models — M2).
  - Frontend (`frontend/`): React + Vite + TypeScript + Tailwind shell with
    routing/layout, runtime-validated API client (whole-request timeout, caller
    cancellation), and a live backend-health widget.
  - Single consolidated CI workflow (`.github/workflows/ci.yml`) with independent
    backend/frontend jobs (lint, typecheck, tests, build, critical audit);
    backend 25 tests and frontend 45 tests passing; live two-server smoke verified.
  - Layout decided in ADR-011: two standalone packages, no npm workspaces, no
    shared-types package (OD-1 resolved).
- M1 backend foundation (`backend/`): Node.js + Express + TypeScript (strict ESM)
  skeleton with `createApp()` factory, `GET /api/v1/health`, zod-validated env
  config, structured JSON logging with secret redaction, centralized error
  envelope, CORS allowlist, request-validation middleware, graceful shutdown,
  Prisma tooling-only setup (no models yet — M2), `.env.example` placeholders,
  Vitest/Supertest tests, ESLint, and a GitHub CI workflow (ADR-010). (Frontend
  scaffold completed subsequently in PR #3 — see the M1 completion entry above.)

- Complete project documentation foundation (Milestone M0):
  - `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.gitignore`
  - `docs/PROJECT_OVERVIEW.md`, `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`,
    `docs/SYSTEM_DESIGN.md`, `docs/DATABASE_DESIGN.md`, `docs/API_DOCUMENTATION.md`,
    `docs/SECURITY.md`, `docs/EMAIL_DELIVERABILITY.md`, `docs/DEPLOYMENT.md`,
    `docs/TESTING_STRATEGY.md`, `docs/COLLABORATION.md`,
    `docs/DEVELOPMENT_GUIDELINES.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`,
    `docs/PLANNING.md`, `docs/STATUS.md`
  - GitHub templates: pull request template, bug report, feature request, task issue templates
- Confirmed technology baseline: React + Vite + TypeScript + Tailwind CSS;
  Node.js + Express + TypeScript; PostgreSQL + Prisma; Gmail API + Google OAuth 2.0;
  Vercel hosting; database-backed email queue with scheduled processing.
- Milestone plan M0–M12 and live status tracker (`docs/STATUS.md`).

- Mandatory GitHub Pull Request workflow enforced in documentation (`AGENTS.md`,
  `CONTRIBUTING.md`, `docs/COLLABORATION.md`, `docs/DEVELOPMENT_GUIDELINES.md`,
  `.github/PULL_REQUEST_TEMPLATE.md`): no direct pushes/commits to `main`/`develop`,
  no force-push, every pushed branch requires a PR (targeting `develop`; release
  PRs only to `main`), review requested from `soubhagya-behera`, never auto-merged.
- Review feedback on PR #1 addressed: symmetric two-developer reviewer policy
  (Debashish `debashis-behera-java` ↔ Soubhagya `soubhagya-behera`, author selected
  by GitHub username, author never self-approves); documented project policy vs
  GitHub-enforced branch protection distinguished (enforcement unverified, not
  claimed); nine-step agent workflow (AGENTS.md) vs sixteen-step collaboration
  workflow (docs/COLLABORATION.md) clarified; PR template records submitted ≠ approved.

### Notes

- M1 foundation application code exists (frontend + backend skeletons with a verified
  health integration). No database models/migrations, authentication, OAuth
  configuration, Gmail integration, or deployment has been created yet — those
  begin in M2. Milestones M2–M12 remain pending.
- Hosting plan limits (Vercel Functions/cron, database provider) are to be verified
  at deployment time — see `docs/DEPLOYMENT.md` open questions.

## Versioning Policy

- Versions follow Semantic Versioning once an application release exists
  (e.g. `0.1.0` for first MVP).
- Every user-visible change lands under `Unreleased` first, then is grouped by
  version heading at release time with a release date.
- Documentation-only changes are recorded here when they affect contributors/agents
  (e.g. process, stack, or architecture changes).

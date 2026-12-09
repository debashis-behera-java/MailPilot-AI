# Changelog

All notable changes to MailPilot AI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> Until the first application release, changes are documentation/process changes only. No application version has been released.

## [Unreleased]

### Added

- M1 backend foundation (`backend/`): Node.js + Express + TypeScript (strict ESM)
  skeleton with `createApp()` factory, `GET /api/v1/health`, zod-validated env
  config, structured JSON logging with secret redaction, centralized error
  envelope, CORS allowlist, request-validation middleware, graceful shutdown,
  Prisma tooling-only setup (no models yet — M2), `.env.example` placeholders,
  Vitest/Supertest tests, ESLint, and a GitHub CI workflow (ADR-010). Frontend
  scaffold remains the pending M1 remainder; M1 is not yet complete.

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

- No application code, database schema/migrations, OAuth configuration, or deployment
  has been created. All application milestones (M1–M12) remain pending.
- Hosting plan limits (Vercel Functions/cron, database provider) are to be verified
  at deployment time — see `docs/DEPLOYMENT.md` open questions.

## Versioning Policy

- Versions follow Semantic Versioning once an application release exists
  (e.g. `0.1.0` for first MVP).
- Every user-visible change lands under `Unreleased` first, then is grouped by
  version heading at release time with a release date.
- Documentation-only changes are recorded here when they affect contributors/agents
  (e.g. process, stack, or architecture changes).

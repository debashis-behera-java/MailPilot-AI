# MailPilot AI

> Recruiter outreach and email campaign automation — send personalized, scheduled emails from your own Gmail account, with full control over templates, resumes, recipients, and campaign status.

**Status:** ✅ M0–M1 complete — runnable frontend + backend foundations with a verified live health integration (PR #2 backend, PR #3 frontend, both merged). Authentication, Gmail, campaigns, and database models arrive in M2+. See [docs/STATUS.md](docs/STATUS.md).

---

## What MailPilot AI Is

MailPilot AI lets a user:

1. Register and securely log in.
2. Connect their Gmail account via Google OAuth 2.0.
3. Import recruiters from a CSV file.
4. Upload and manage their CV/resume.
5. Create reusable email templates.
6. Create outreach campaigns and configure a sending interval (e.g. every 5, 10, 15, or 30 minutes).
7. Automatically send personalized emails (with the selected CV attached) on schedule.
8. Monitor sent / failed / bounced / replied activity where Gmail data supports it.
9. Pause, resume, or cancel campaigns, and view analytics.

MailPilot AI prioritizes **reliability, security, maintainability, privacy, and responsible email delivery**. It does **not** guarantee inbox placement and does **not** attempt to bypass Gmail sending limits or spam protections.

## Who This Is For

Job seekers and professionals who need to run structured, trackable recruiter outreach without manually sending the same email hundreds of times — while staying within Gmail's quotas and policies.

## Current Implementation vs. Planned Product

**Implemented today (M1 foundation):**

- Backend (`backend/`): Node.js + Express + TypeScript API skeleton — `GET /api/v1/health`, zod-validated configuration (fail-fast in production), structured JSON logging with secret redaction, centralized success/error envelopes, CORS allowlist, request-validation middleware, `x-request-id` correlation, graceful shutdown, Prisma **tooling only** (no models/migrations yet).
- Frontend (`frontend/`): React + Vite + TypeScript + Tailwind CSS SPA shell — layout/routing (Home + Not Found), a runtime-validated API client (whole-request timeout, caller cancellation, envelope/health validation), and a backend-connectivity widget wired to the health endpoint.
- One GitHub CI workflow (`.github/workflows/ci.yml`) with independent backend/frontend jobs: lint, typecheck, tests, build, critical dependency audit.
- Test suites: backend 25 tests, frontend 45 tests — all passing, plus a verified live two-server smoke (frontend shows "Backend: OK (ok)").

**Planned, not yet implemented (M2–M12 — see [docs/PLANNING.md](docs/PLANNING.md)):** user authentication (M2, first Prisma models/migrations), Gmail OAuth connection (M3), recruiter CSV import (M4), resume management (M5), email templates (M6), campaigns (M7), scheduling/queue processing (M8), Gmail sending (M9), delivery/reply tracking (M10), security hardening (M11), production deployment (M12). **None of these work yet** — in particular, there is no login, no Gmail connection/sending, no campaign or scheduling functionality, and no database schema beyond Prisma tooling.

## Technology Stack (Confirmed Baseline)

| Layer | Choice |
|---|---|
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express.js + TypeScript |
| Database | PostgreSQL via Prisma ORM |
| Email | Gmail API + Google OAuth 2.0 |
| Hosting | Vercel (frontend) + Vercel Functions (API) — **target; no deployment exists yet (M12)** |
| Database hosting | Managed PostgreSQL provider |
| Scheduling | Database-backed queue + Vercel Cron / external scheduler (subject to plan limits) |

> Redis, paid AI services, and other infrastructure are **not** mandatory dependencies. Any addition must be justified in [docs/DECISIONS.md](docs/DECISIONS.md).

⚠️ **Serverless platforms do not run persistent background workers.** Scheduled sending is therefore designed around a database-backed queue processed by short, idempotent invocations — see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md).

## Documentation

Start here, in this order:

| Document | Purpose |
|---|---|
| [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) | Vision, problem, users, MVP scope, non-goals |
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional / non-functional requirements, journeys, acceptance criteria |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | High-level, frontend, backend, database, Gmail, scheduling, deployment architecture |
| [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md) | Authentication, OAuth, import, campaign, sending, retry, pause/resume flows |
| [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) | Planned PostgreSQL schema (not yet implemented) |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | REST API (`GET /api/v1/health` implemented in M1; remaining endpoints planned) |
| [docs/SECURITY.md](docs/SECURITY.md) | JWT, password hashing, OAuth token protection, validation, privacy |
| [docs/EMAIL_DELIVERABILITY.md](docs/EMAIL_DELIVERABILITY.md) | Gmail quotas, SPF/DKIM/DMARC, bounces, suppression, responsible sending |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel, PostgreSQL, Google OAuth, cron, production checklist |
| [docs/TESTING_STRATEGY.md](docs/TESTING_STRATEGY.md) | Unit, integration, API, OAuth, queue, security, E2E testing |
| [docs/COLLABORATION.md](docs/COLLABORATION.md) | Branching, PRs, reviews for the two-developer team |
| [docs/DEVELOPMENT_GUIDELINES.md](docs/DEVELOPMENT_GUIDELINES.md) | TypeScript, naming, API/DB conventions, logging |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Architecture Decision Records (ADRs) |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Milestones M0–M12 at a glance |
| [docs/PLANNING.md](docs/PLANNING.md) | Detailed milestone tasks, dependencies, acceptance criteria |
| [docs/STATUS.md](docs/STATUS.md) | Live project status tracker — **read this first when resuming work** |
| [AGENTS.md](AGENTS.md) | Operating instructions for AI coding agents (and humans) |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [CHANGELOG.md](CHANGELOG.md) | Change history |

## Project State

- ✅ **M0 — Documentation and project foundation:** complete.
- ✅ **M1 — Repository and application setup:** complete — standalone `backend/` and `frontend/` packages (ADR-011), health endpoint, consolidated CI, verified live integration. Prisma is tooling-only (no models/migrations until M2); no deployment exists yet.
- ⬜ **M2–M12:** pending. Auth/Gmail/campaign features are **not** implemented.

Nothing in this repository should be assumed to be implemented unless [docs/STATUS.md](docs/STATUS.md) says so.

## Repository Structure

```text
backend/                  Express API (standalone npm package)
  src/                    app factory, routes, middleware, lib (config/logger/prisma/errors)
  tests/                  Vitest + Supertest suites
  prisma/schema.prisma    tooling only in M1 — no models until M2
frontend/                 React SPA (standalone npm package)
  src/                    pages, components (layout, HealthStatus), lib (config, apiClient)
.github/workflows/ci.yml  single CI workflow: independent backend + frontend jobs
docs/                     design, planning, status, and decision records
```

## Prerequisites

- **Node.js ≥ 20** (and npm, which ships with Node).
- No database, Google account, or external service is needed for M1: the health endpoint does not connect to PostgreSQL (verified with no database running). A real development PostgreSQL database is an owner-held setup step for M2 schema work (see "Database status" below).

## Local Development

Backend (port 4000):

```bash
cd backend
cp .env.example .env   # placeholders only — never commit real .env
npm ci                 # runs `prisma generate` via postinstall (tooling only)
npm run dev            # http://localhost:4000
curl http://localhost:4000/api/v1/health
# {"success":true,"data":{"status":"ok"}}
```

Frontend (port 5173):

```bash
cd frontend
cp .env.example .env   # optional — the default base URL works for local dev
npm ci
npm run dev            # http://localhost:5173
```

With both running, the home page's "Backend connection" widget shows **Backend: OK (ok)**. With the backend stopped it shows the unavailable/error state (by design — never a fake success). See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for per-package details.

### Environment configuration

Backend (`.env`, placeholders in `backend/.env.example`): `NODE_ENV`, `PORT` (default 4000), `DATABASE_URL` (required in production; the M1 health endpoint runs without a live database), `JWT_SECRET` / `TOKEN_ENCRYPTION_KEY` / `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `CRON_SECRET` (reserved for M2/M3/M8; production-validated where noted in `backend/src/lib/config.ts`), `ALLOWED_ORIGINS` (CORS allowlist; defaults to `http://localhost:5173` outside production, required in production).

Frontend (`.env`, placeholders in `frontend/.env.example`): only `VITE_API_BASE_URL` (default `http://localhost:4000/api/v1`). Only `VITE_`-prefixed variables reach the browser — **never put secrets in frontend env**.

### Commands

| Task | Backend (`cd backend`) | Frontend (`cd frontend`) |
|---|---|---|
| Dev server | `npm run dev` | `npm run dev` |
| Lint | `npm run lint` | `npm run lint` |
| Typecheck | `npm run typecheck` | `npm run typecheck` |
| Tests | `npm test` | `npm test` |
| Production build | `npm run build` | `npm run build` |
| Dependency audit | `npm audit --audit-level=critical` (CI) | `npm audit --audit-level=critical` |

### Database status (M1 boundary)

Prisma is configured as **tooling only**: `backend/prisma/schema.prisma` declares the generator and PostgreSQL datasource with **no application models**, and there are no migrations. The application schema (users, oauth accounts, recruiters, …) and the first migrations land in **M2** ([docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) is the design intent) against a development PostgreSQL database created by the project owner. Do not run migrations or point `DATABASE_URL` at any database as part of M1.

### API health endpoint

`GET /api/v1/health` (no auth) returns `{"success":true,"data":{"status":"ok"}}` with an `x-request-id` header. Unknown routes and malformed JSON return the standard error envelope (`{"success":false,"error":{"code":"NOT_FOUND"|"INVALID_JSON","message":"…"}}`). Full contract: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) (health implemented; all other endpoints planned for M2+).

## Collaboration

Two-developer project. GitHub is the source of truth. Branches: `main` (stable), `develop` (integration), and topic branches (`feature/*`, `fix/*`, `docs/*`, `refactor/*`, `test/*`, `chore/*`) merged only via reviewed PRs targeting `develop` — never direct commits to `main`/`develop`, never force-push, never auto-merge. Reviews follow the symmetric policy (Debashish `debashis-behera-java` ↔ Soubhagya `soubhagya-behera`; the author never approves their own PR). See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/COLLABORATION.md](docs/COLLABORATION.md). External contributors are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for the fork-and-PR workflow, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Security controls are designed from M2 onward (password hashing, JWT handling, encrypted OAuth token storage, log redaction, CORS/headers) — see [docs/SECURITY.md](docs/SECURITY.md). The M1 foundations already enforce: no secrets in the repo or frontend env, secret-redacting structured logs, safe client-facing error envelopes (no stack traces/internals), and runtime envelope validation in the frontend client. To report a vulnerability, contact the repository owners (`debashis-behera-java` / `soubhagya-behera`) privately (e.g. GitHub private vulnerability reporting or a private message) — please do not open a public issue with exploit details. See [SECURITY.md](SECURITY.md) for the reporting policy.

## Responsible Use

MailPilot AI sends mail **from the user's own connected Gmail account, within Gmail's published quotas**. Users are responsible for lawful, consented outreach, accurate recipient data, and honoring opt-outs/bounces via the suppression list. The application must never promise guaranteed inbox placement.

## License

MailPilot AI is licensed under the [Apache License, Version 2.0](LICENSE). Copyright © 2026 Debashis Behera and Soubhagya Behera. Each contributor retains copyright ownership of their own original contributions (see [ADR-012](docs/DECISIONS.md)).

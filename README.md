# MailPilot AI

> Recruiter outreach and email campaign automation — send personalized, scheduled emails from your own Gmail account, with full control over templates, resumes, recipients, and campaign status.

**Status:** 🔄 M1 in progress — backend foundation implemented (health endpoint + infrastructure; frontend scaffold pending). See [docs/STATUS.md](docs/STATUS.md).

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

## Technology Stack (Confirmed Baseline)

| Layer | Choice |
|---|---|
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| Backend | Node.js + Express.js + TypeScript |
| Database | PostgreSQL via Prisma ORM |
| Email | Gmail API + Google OAuth 2.0 |
| Hosting | Vercel (frontend) + Vercel Functions (API) |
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

- ✅ **M0 — Documentation and project foundation:** complete (this documentation set).
- 🔄 **M1 — Repository and application setup:** in progress — backend foundation (`backend/`, health endpoint) implemented; frontend scaffold pending.
- ⬜ **M2–M12:** pending. No frontend, database schema/models, migrations, OAuth configuration, or deployment exists yet. Auth/Gmail/campaign features are **not** implemented.

Nothing in this repository should be assumed to be implemented unless [docs/STATUS.md](docs/STATUS.md) says so.

## Getting Started (Backend)

Prerequisite: Node.js ≥ 20.

```bash
cd backend
cp .env.example .env   # placeholders only — never commit real .env
npm install            # runs `prisma generate` (tooling only in M1)
npm run dev            # http://localhost:4000
curl http://localhost:4000/api/v1/health
# {"success":true,"data":{"status":"ok"}}
```

Frontend setup instructions will be added when the M1 frontend scaffold lands. See [backend/README.md](backend/README.md) for scripts and layout.

## Collaboration

Two-developer project. GitHub is the source of truth. Branches: `main` (stable), `develop` (integration), `feature/*`, `fix/*`, `docs/*`. No direct commits to `main`. See [docs/COLLABORATION.md](docs/COLLABORATION.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Responsible Use

MailPilot AI sends mail **from the user's own connected Gmail account, within Gmail's published quotas**. Users are responsible for lawful, consented outreach, accurate recipient data, and honoring opt-outs/bounces via the suppression list. The application must never promise guaranteed inbox placement.

## License

To be decided by the project owners (open question — see [docs/STATUS.md](docs/STATUS.md)).

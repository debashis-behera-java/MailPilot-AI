# Deployment — MailPilot AI

> **No deployment exists yet.** This document is the plan for M12 (with per-milestone previews from M1). Hosting plan limits quoted by vendors change frequently — **verify current limits on official vendor pages before relying on them**; items marked "verify" below must be confirmed, not assumed.

## 1. Targets

| Part | Target | Notes |
|---|---|---|
| Frontend | Vercel static hosting (Vite build output) | SPA served from the Vercel project |
| Backend API | Vercel Functions (Express app adapted as a function entry) | Stateless handlers; no long-running processes |
| Queue processor | Vercel Function invoked by scheduler (same codebase, transport-agnostic `processDueJobs`) | Extractable to a standalone worker later if needed |
| Database | Managed PostgreSQL provider (chosen in M12) | Connection via pooled endpoint (see §4) |
| Scheduler | Vercel Cron if plan permits the needed frequency, else an external cron service calling the protected processor endpoint | Decision at M8/M12 based on verified limits |

## 2. Repository & Branch Deployment Model

- GitHub is the source of truth; Vercel Git integration deploys previews per PR/branch and production from `main`.
- `develop` → staging/preview environment; `main` → production. Promotions follow COLLABORATION.md (reviewed PRs only).
- Monorepo vs separate apps: decided in M1 (ADR-011 in [DECISIONS.md](DECISIONS.md)): single repository with two standalone packages (`frontend/`, `backend/`), no npm workspaces.

## 3. Environment Variables (names only — values live in platform stores)

| Variable | Used by | Notes |
|---|---|---|
| `DATABASE_URL` | API + processor | Pooled Postgres connection string |
| `DIRECT_URL` | Prisma Migrate only (CI / deliberate deploy step) — **never** API/processor runtime | Direct (unpooled) Postgres connection string (`directUrl`, ADR-013); optional for runtime startup |
| `JWT_SECRET` | API | Strong random; rotation procedure in SECURITY.md |
| `TOKEN_ENCRYPTION_KEY` | API + processor | AES-GCM key for OAuth tokens; versioned |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | API (OAuth) | From Google Cloud Console, per environment |
| `CRON_SECRET` | Processor endpoint | Shared secret checked (constant-time) on scheduler calls |
| `ALLOWED_ORIGINS` | API | CORS allowlist per environment |
| `STORAGE_*` | API (resumes) | Blob/object storage credentials if applicable (M5/M12 decision) |
| `NODE_ENV` | All | `production` in prod |

An `.env.example` with placeholders is a M1 deliverable (created with app scaffolding — **not** in M0, since no app exists). Never commit real `.env` files.

## 4. PostgreSQL Connection

- Use the provider's **pooled** connection endpoint (transaction pooling) — serverless functions create many short-lived connections; direct connections can exhaust provider limits. Verify the provider's pooling mode/version requirements at M12.
- Prisma client: instantiated once per function instance (module scope), not per request.
- Migrations: run via Prisma Migrate from CI/a deliberate deploy step — **never** auto-migrate inside request handlers. Rollback = previous app version + (if needed) a compensating migration; destructive migrations require a backup first (production checklist).

## 5. Google Cloud OAuth Configuration (per environment)

1. Create/select a Google Cloud project; enable the **Gmail API**.
2. Configure the OAuth consent screen (external; publish/verify per Google's current requirements — **verify** testing vs production app status and its effect on token lifetime/user limits **before launch**: unverified/test-mode apps impose restricted users and short refresh-token lifetimes, which would break scheduled sending; this is a launch blocker to resolve in M3/M12).
3. Create OAuth 2.0 Web credentials; register exact redirect URIs:
   - Local dev: `http://localhost:<dev-port>/api/v1/gmail/callback`
   - Preview/staging and production equivalents (each environment's domain).
   (Exact ports/paths fixed in M1/M3 setup docs — do not invent them here.)
4. Store client id/secret only in env vars (per environment).
5. Scopes: least-privilege set finalized in M3 (send + minimal read for tracking); record in DECISIONS.md.

## 6. Cron / Scheduler Configuration

- Processor needs invocation cadence finer than the finest campaign interval granularity minute-level behavior (a tick every 1–5 minutes is the design target — exact cadence set in M8).
- **Free-tier vs paid — verify:** Vercel Cron frequency/fidelity and Function duration limits depend on plan and have changed historically (e.g. daily-only on some hobby tiers in the past). **Do not assume.** At M8/M12:
  - Check the current official Vercel docs for the project's plan: cron expression granularity, frequency caps, function max duration, invocation limits.
  - If Vercel Cron cannot meet the cadence, use an external scheduler (e.g. a cron-job service or a tiny scheduled function on another provider) hitting `POST /api/v1/internal/process-due-jobs` with `CRON_SECRET`. The processor code does not change.
  - If even that proves unreliable at scale, extract `processDueJobs` into a dedicated worker service (design already supports this — ARCHITECTURE.md §6) via ADR.
- Scheduler failures are observable: processor logs each run (claimed/sent/deferred/failed); missing runs alarm via hosting logs review (M12 ops note).

## 7. Free-Tier vs Paid Summary (verify at M12)

| Capability | Free tier expectation | Paid may be needed for |
|---|---|---|
| Vercel hosting/functions | Dev, previews, low-traffic MVP plausible | Higher function duration, cron frequency, bandwidth/invocations |
| Managed Postgres | Small free instance plausible for MVP | Connection count, storage, backups, PITR, pooling features |
| Gmail API | Quota-based (not a fee per se) for the user's own account; consent-screen status matters more than payment | Google Workspace accounts have higher sending limits (user's account choice, not an app fee) |
| File storage for resumes | Small free blob tier plausible | Storage/egress beyond free allowances |

**Rule:** record the actually-verified limits (with date checked) in this file at M12. Until then, treat every limit above as unverified.

## 8. Production Deployment Checklist

- [ ] `main` green: build + full test suite passing (no skipped/hidden failures)
- [ ] DB backup taken (or provider snapshot confirmed) before migrations
- [ ] Prisma migrations reviewed & applied deliberately; app deployed after
- [ ] Env vars set in production store (all of §3); `.env.example` matches names
- [ ] Google OAuth: production redirect URI registered; consent screen status/publishing verified (token lifetime OK for scheduled sending)
- [ ] Scheduler configured (Vercel Cron plan verified **or** external cron live) with `CRON_SECRET`; test tick observed in logs
- [ ] CORS allowlist + security headers correct for production domain
- [ ] `/health` green; login + Gmail connect smoke-tested on production
- [ ] End-to-end smoke: create campaign → due job sends via Gmail → recipient/log/analytics correct → pause/resume works
- [ ] Rollback plan ready (previous Vercel deployment redeploy + migration note)
- [ ] `docs/STATUS.md`, `CHANGELOG.md`, this file updated with verified limits/dates

## 9. Rollback & Incident Notes

- Code rollback: redeploy previous Vercel deployment (fast, stateless app).
- Data rollback: only via backup restore (point-in-time if provider offers) — queue design means in-flight rows are safe to reprocess after rollback (idempotent), which simplifies incidents.
- Token-key/JWT-secret rotation incidents follow SECURITY.md §6.

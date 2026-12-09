# Architecture Decision Records (ADR) — MailPilot AI

Significant architectural choices are recorded here as ADRs. **Format:** `ADR-NNN — Title` with Status, Context, Decision, Consequences (incl. trade-offs and revisit triggers). A decision is binding once Accepted; changing it requires a new ADR that supersedes the old one — never edit history silently. Status values: `Accepted`, `Proposed`, `Superseded by ADR-NNN`.

Initial decisions (M0) record the confirmed baseline from the project brief.

---

## ADR-001 — React + Vite (with TypeScript + Tailwind CSS) for the frontend

- **Status:** Accepted (M0)
- **Context:** Greenfield SPA needing fast dev/build, strong typing, and a small-team-friendly UI stack.
- **Decision:** Frontend is React + Vite + TypeScript + Tailwind CSS, deployed as a static SPA on Vercel.
- **Alternatives considered:** Next.js (SSR/meta-framework benefits unneeded for an authenticated SPA; heavier server assumptions), Vue/Angular (team baseline already specified React).
- **Consequences:** (+) Fast HMR/builds, huge component ecosystem, types shared with backend contracts. (−) All routing/auth is client-side UX; server remains the authority (SECURITY.md). Revisit only if SSR/SEO becomes a real requirement.
- **Revisit trigger:** Need for server-rendered public pages or SEO — new ADR required.

## ADR-002 — Node.js + Express + TypeScript backend (over Java Spring Boot)

- **Status:** Accepted (M0)
- **Context:** API + OAuth + queue processor in one TypeScript codebase deployable to Vercel Functions; two-developer team.
- **Decision:** Backend is Node.js + Express.js + TypeScript with explicit layering (routes/services/lib).
- **Alternatives considered:** Java Spring Boot (excellent enterprise option, but separate JVM toolchain/ecosystem, heavier cold-start/ops fit for Vercel Functions, and splits types from the frontend).
- **Consequences:** (+) Single language/tooling across the repo; natural Vercel Function fit; processor portable to a Node worker. (−) Express is unopinionated — layering/discipline enforced by DEVELOPMENT_GUIDELINES.md. Module system/serverless adapter details decided in M1.
- **Revisit trigger:** Measured performance/ops pain attributable to Node/Express specifically (not hypothesized).

## ADR-003 — PostgreSQL (over MongoDB) as the system of record

- **Status:** Accepted (M0)
- **Context:** Users, recruiters, campaigns, recipients, queue rows, logs with strong relational invariants (ownership, uniqueness, send-once) and transactional multi-row writes.
- **Decision:** PostgreSQL is the database.
- **Alternatives considered:** MongoDB (flexible documents, but cross-collection invariants/transactions/row-lock queue claiming are weaker fits; uniqueness/ownership enforcement would move entirely into app code).
- **Consequences:** (+) FKs, unique constraints, transactions, `FOR UPDATE SKIP LOCKED` for queue claims. (−) Schema discipline required (migrations). Revisit: n/a for MVP.

## ADR-004 — Prisma ORM for database access & migrations

- **Status:** Accepted (M0)
- **Context:** Type-safe queries + migrations integrated with TypeScript backend.
- **Decision:** Use Prisma ORM against PostgreSQL; schema/migrations arrive in M2 (not M0).
- **Alternatives considered:** Raw `pg` (more control, more boilerplate/error surface), other ORMs (Drizzle etc. — viable, but baseline specifies Prisma).
- **Consequences:** (+) Type safety end-to-end, structured migrations. (−) Serverless connection pooling needs provider pooler care (DEPLOYMENT.md §4); raw SQL still used sparingly for queue claims (parameterized). Revisit if Prisma/vercel constraints prove blocking — requires ADR.

## ADR-005 — Gmail API + Google OAuth 2.0 as the primary email integration (over SMTP)

- **Status:** Accepted (M0)
- **Context:** Send personalized mail with attachments *as the user*, track threads/replies where possible, avoid storing mailbox passwords.
- **Decision:** Integrate via Google OAuth 2.0 (offline access → encrypted refresh token) + Gmail API (`messages.send`, thread/message reads for tracking).
- **Alternatives considered:** SMTP with app passwords (password storage burden, no thread/reply API parity, provider restrictions on app passwords), third-party ESP (changes sender identity/reputation model; paid dependency).
- **Consequences:** (+) No mailbox passwords; per-user identity; quota/thread signals honoured. (−) Token encryption/refresh lifecycle complexity (SECURITY.md §2); consent-screen publishing/verification is a launch prerequisite (DEPLOYMENT.md §5). Revisit scope list in M3.

## ADR-006 — Vercel deployment (frontend + Functions + Cron/external scheduler)

- **Status:** Accepted (M0), with verification duties
- **Context:** Git-driven hosting for a small team; static SPA + stateless API fit serverless well; scheduling does **not** (see ADR-007).
- **Decision:** Host frontend and API on Vercel; PostgreSQL via a managed provider; scheduling via Vercel Cron **if verified plan limits allow**, otherwise an external scheduler calling the same protected processor endpoint.
- **Consequences:** (+) Integrated previews/deploys. (−) Function duration/cron-frequency plan limits shape tick cadence — **must be verified on official docs at M8/M12**; this ADR does not assert any current limit. Revisit if verified limits block required cadence (fallback: external scheduler → dedicated worker).

## ADR-007 — Database-backed queue + scheduled invocations (over in-memory timers)

- **Status:** Accepted (M0)
- **Context:** Vercel Functions are not persistent workers (ARCHITECTURE.md §6.1); campaign sends must survive crashes/deploys/timeouts without loss or duplication.
- **Decision:** All scheduled sending lives in the PostgreSQL `email_queue` (scheduled_at, leases/locking, unique `dedupe_key`, bounded retries). Short periodic invocations claim due rows, send via Gmail, record outcomes. `processDueJobs` is transport-agnostic so it can later run as a dedicated worker unchanged.
- **Alternatives considered:** In-memory `setInterval` loops (incorrect on serverless — process dies), Redis/BullMQ (extra infra; unjustified for MVP — would need its own ADR), provider-native queues (vendor coupling).
- **Consequences:** (+) Durable, idempotent, observable, portable. (−) Send timeliness = scheduler tick granularity ("approximately every N minutes"). Cron/plan limits are the key external risk (ADR-006 verification).

## ADR-008 — No Redis / paid AI / extra infrastructure as mandatory MVP dependencies

- **Status:** Accepted (M0)
- **Context:** Brief requires justifying any such addition; MVP scale achievable with Postgres queue + cron/external scheduler.
- **Decision:** MVP dependencies are limited to the confirmed stack. Redis, AI services, dedicated workers, etc. require a future ADR with measured need.
- **Consequences:** (+) Lower cost/complexity/failure modes. (−) Revisit if queue throughput or reply-detection latency measurably demands it.

## ADR-009 — Multi-user isolation enforced server-side from day one

- **Status:** Accepted (M0)
- **Context:** Multiple users' recruiters/resumes/campaigns/tokens coexist; leakage is a critical defect class.
- **Decision:** Every user-owned row carries `user_id`; every query is owner-scoped from the JWT; cross-user access returns 404; isolation tests are release-blocking (TESTING_STRATEGY.md §3/§8).
- **Consequences:** Slight query verbosity accepted everywhere; no "add isolation later" debt.

## ADR-010 — Backend foundation layout and tooling (M1)

- **Status:** Accepted (M1, backend slice)
- **Context:** M1 begins with the backend foundation only (this task's authorized scope); the documented M1 also includes a frontend scaffold, which remains pending within M1. OD-1 (layout) is therefore only partially resolved.
- **Decision:**
  - Standalone npm package in `backend/` (not an npm-workspaces monorepo yet); `frontend/` layout deferred to the M1 remainder.
  - ESM + TypeScript strict (`NodeNext`, `.js` import specifiers) per DEVELOPMENT_GUIDELINES ("ES modules"); CommonJS rejected for that reason.
  - Express 4 app via a transport-agnostic `createApp()` factory (`backend/src/app.ts`) — local `listen()` now, Vercel Function adapter wiring at deployment (M12, ADR-006); no Vercel-specific code in M1.
  - `zod` for env validation (fail-fast, production requires `DATABASE_URL` + ≥32-char `JWT_SECRET`) and the `validate` request middleware; hand-rolled JSON logger with recursive secret redaction (no logging dependency).
  - Vitest + Supertest (tests), ESLint flat config (`typescript-eslint`), `tsx` for dev. Health endpoint is dependency-free (no DB) per API_DOCUMENTATION §2.
  - Prisma **tooling only** in M1: `backend/prisma/schema.prisma` has generator+datasource and no models; `postinstall` runs `prisma generate` (needs `DATABASE_URL` set — `.env.example` placeholder locally, dummy CI env in CI). Models/migrations arrive in M2 (ADR-004).
- **Consequences:** (+) Runnable, tested backend skeleton with CI (`.github/workflows/ci.yml`: lint, typecheck, test, build, critical-audit gate). (−) Two known residuals, recorded honestly: (a) npm 10.8.2's arborist crashes (`edgesOut`) resolving vitest 5 peer sets, so vitest is pinned to ^4.1.12 — revisit on newer npm; (b) `npm audit` reports 4 **high** (0 critical) via the Prisma CLI tooling chain (`@prisma/config` → `effect`/`deepmerge-ts`) at M1 — dev/build-time only, no criticals; a Prisma major bump is an M11/M12 hardening candidate. Revisit frontend layout + workspaces when the M1 frontend scaffold lands.
- **Revisit trigger:** Frontend scaffolding (completes OD-1), or M2 when the real Prisma schema lands.

## Open / Proposed Decisions (resolve in named milestones, then append ADRs)

| # | Question | Target milestone |
|---|---|---|
| OD-1 | Monorepo layout & frontend/backend folder structure; shared-types strategy — **backend decided (ADR-010: standalone `backend/` package); frontend layout + workspaces still open** | M1 (remainder) |
| OD-2 | JWT delivery (httpOnly cookie vs bearer storage) + refresh strategy (SECURITY.md §1) | M2 |
| OD-3 | PG enum strategy; `updated_at` mechanism; ownership-invariant enforcement style (DATABASE_DESIGN §15) | M2 |
| OD-4 | Gmail OAuth scope list (send + tracking reads) | M3 |
| OD-5 | Queue parameters: batch size, lease duration, max attempts, backoff schedule, resume re-spacing rule | M8 |
| OD-6 | Scheduler choice per verified plan limits (Vercel Cron vs external) | M8/M12 |
| OD-7 | Resume storage backend (Vercel Blob vs object storage vs volume) | M5/M12 |
| OD-8 | Managed Postgres provider + pooling mode | M12 |
| OD-9 | Project license | Owners, pre-public-release |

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

## ADR-011 — Repository layout: two standalone packages, one CI workflow (M1 complete)

- **Status:** Accepted (M1, integration consolidation)
- **Context:** OD-1 asked for the monorepo/folder layout and shared-types strategy. ADR-010 decided the backend slice (standalone `backend/` package) and deferred the frontend layout/workspaces question. Both foundations have now landed and merged (backend PR #2, frontend PR #3), so the layout can be settled on actual evidence rather than projection.
- **Decision:**
  - **Two standalone npm packages, no npm workspaces:** `backend/` (Node.js + Express + TypeScript, ESM) and `frontend/` (React + Vite + TypeScript + Tailwind CSS), each with its own `package.json`/lockfile, scripts, and ESLint/TypeScript configuration. There is **no root workspace package** and **no shared-types package** in the actual repository.
  - Type sharing is by contract, not by package: the frontend mirrors the documented envelope/API shapes in `frontend/src/lib/apiClient.ts` (runtime-validated at the boundary) and the backend owns the shapes in `backend/src/`. Contract tests on both sides keep them in sync (DEVELOPMENT_GUIDELINES §1 approach until/unless a future ADR adopts generated/shared types).
  - **One GitHub CI workflow** (`.github/workflows/ci.yml`) with independent `backend` and `frontend` jobs (separate working directories, caches, `npm ci` from each committed lockfile; lint, typecheck, tests, build, and `npm audit --audit-level=critical` per app).
  - Local defaults that the packages agree on: backend port **4000** under `/api/v1`, frontend Vite dev port **5173**, backend development CORS default `http://localhost:5173` (production origins required in `ALLOWED_ORIGINS`).
- **Alternatives considered:** npm-workspaces monorepo with a shared `types`/`contracts` package (rejected for M1: the two apps share no code today beyond JSON shapes, and workspace tooling would add install/CI complexity without a current consumer); single root package (rejected: conflicting dev/build tooling and the confirmed independent-app deployment model).
- **Consequences:** (+) Each app installs, builds, tests, and audits independently (a frontend-only change does not force a backend install in its job); matches how PR #2/PR #3 actually landed and how CI runs today. (−) JSON contract shapes are duplicated across the two packages and must be kept in sync manually (mitigated by runtime validation on the frontend and contract tests on both sides). (−) No atomic cross-package refactors until a workspace/shared package is deliberately adopted.
- **Revisit trigger:** A second frontend/backend consumer of shared types appears, generated API types become worthwhile, or workspace-level tooling pain is measured — any move to workspaces or a shared-types package requires a new ADR superseding this one. ADR-010 remains the historical record of the backend-only decision and is not rewritten.

## ADR-012 — License: Apache License 2.0 (M-OSS)

- **Status:** Accepted (M-OSS, PR-A)
- **Context:** OD-9 (project license) was left to the owners before any public release. The repository is now public with merged frontend/backend foundations, and the M-OSS milestone requires an explicit, established license before external contributions are invited.
- **Decision:**
  - Adopt the **Apache License, Version 2.0** for the MailPilot AI project. The root `LICENSE` file contains the complete canonical license text obtained from the official Apache source (https://www.apache.org/licenses/LICENSE-2.0.txt), with the appendix completed as `Copyright 2026 Debashis Behera and Soubhagya Behera`.
  - Copyright attribution: **Debashis Behera and Soubhagya Behera (2026)**. Both maintainers explicitly agreed to Apache-2.0 licensing and this attribution.
  - **Each contributor retains copyright ownership of their own original contributions.** Nothing in this decision transfers ownership; contributions merged into this repository are distributed under Apache-2.0 (inbound = outbound expectation, documented in CONTRIBUTING.md requirements for external contributors in the subsequent M-OSS community-files work).
  - **No `NOTICE` file is introduced initially.** Per the owners' decision, a NOTICE file will be added only if a future distribution or attribution requirement makes it necessary (e.g. Apache-2.0 §4(d) redistribution handling or bundled third-party notices).
  - **No CLA and no DCO requirement** is introduced at this stage.
- **Alternatives considered:** MIT License (also permissive and established, but without Apache-2.0's express patent grant and contributor terms); GPL-3.0 (strong copyleft — rejected: the project goals favour permissive adoption and minimal friction for external contributors).
- **Consequences:** (+) A permissive, widely recognized, established open-source license is in force from the first public contributions, with contributor ownership preserved and no paperwork friction (no CLA/DCO). (−) Permissive terms allow downstream use/modification, including proprietary derivatives, provided license terms are honoured; changing the license later would require consent of the relevant copyright holders. NOTICE deferral means attribution notices for future distributions must be revisited when distribution happens.
- **Revisit trigger:** First public release/distribution, bundling third-party components with their own notice requirements, or a maintainer proposal to change licensing (which would require a superseding ADR and contributor consent).

## ADR-013 — PostgreSQL URLs: pooled runtime + direct migration connection (M2.1)

- **Status:** Accepted (M2.1)
- **Context:** M2 begins database-first (schema in M2.2, migrations in M2.3; authentication is a later M2 slice). Serverless (Vercel) runtimes must use pooled connections, while Prisma migrations need a direct (unpooled) connection — conflating them in one variable either breaks pooling or breaks migrations. The existing M1 config already required `DATABASE_URL` only in production and kept health dependency-free.
- **Decision:**
  - `DATABASE_URL` = **runtime** connection (pooled/pgBouncer-style endpoint in production; local direct URL in development). The Prisma client (`backend/src/lib/prisma.ts`, module-scope singleton) uses only this. It stays optional in development/test and required in production.
  - `DIRECT_URL` = **migration-only** direct connection, wired as Prisma datasource `directUrl`. The running API never reads it; it is therefore **optional in every environment for runtime startup** and is set only in shells/CI jobs that execute Prisma CLI migration commands. When present, both URLs are format-validated (`postgres:`/`postgresql:` protocol) by `backend/src/lib/config.ts` without ever logging values.
  - Local development may point both variables at the same local PostgreSQL URL (`.env.example` does this). No provider-specific parameters are introduced now; production pooling/URL parameters are verified at deployment (M12).
  - Migrations run via Prisma CLI / deployment step (`migrate deploy`) — never automatically inside request handlers. Prisma stays on **v6**, generator (`prisma-client-js`) unchanged.
  - Lifecycle unchanged: one module-scope client per process, no per-request clients, no per-invocation disconnects in serverless; graceful disconnect remains only in the local long-running entry (`index.ts` signals → `lib/shutdown.ts`). `/health` remains dependency-free liveness.
- **Alternatives considered:** Single URL for everything (simpler locally, but forces a choice between pooled-runtime correctness and migration reliability in production); requiring `DIRECT_URL` at app startup in production (rejected: makes runtime depend on a migration-only secret for no benefit); connection-per-request (rejected: exhausts serverless connections).
- **Consequences:** (+) Migrations and runtime can evolve independently; existing dev/test behavior (health without PostgreSQL, unit tests without a live DB) is preserved; `prisma generate`/install works without `DIRECT_URL`, while `prisma validate`/`migrate` commands require it to be present in the executing environment (documented in `backend/.env.example`). (−) Two variables to set in production scopes that run migrations — mitigated by keeping `DIRECT_URL` out of the runtime app's required set and documenting scopes. Database creation itself remains an owner-held step before M2.2/M2.3.
- **Revisit trigger:** Production provider selection (M12) defines pooled endpoints/parameters; or Prisma major upgrade changes `directUrl` semantics.

## ADR-014 — Authentication tokens: short-lived access JWT + opaque rotated refresh tokens (OD-2, M2.2)

- **Status:** Accepted (M2.2)
- **Context:** SECURITY.md §1 left JWT delivery and any refresh strategy as an M2 decision point, and no schema existed in which to store revocable refresh credentials. The API needs short-lived, stateless request authentication (ARCHITECTURE.md §2/§3: `Authorization: Bearer …` derived server-side per request) without keeping a long-lived credential in JS-accessible browser storage, and without ever storing a usable refresh token in the database.
- **Decision:**
  - **Access token:** a short-lived JWT signed with `JWT_SECRET`, presented as an `Authorization: Bearer …` header. Claims stay minimal per SECURITY.md §1 (`sub` = user id, `iat`, `exp`; no PII/secrets). Expired/invalid → generic `401`.
  - **Refresh token:** an **opaque** (random, unsigned, non-JWT), long(er)-lived credential delivered only in an **HttpOnly** cookie (`Secure` in production; `SameSite=Lax`; explicit path scoped to the auth/refresh endpoints). It is never stored in JS-accessible storage (`localStorage`/`sessionStorage`), never returned in a response body, and never logged or placed in a URL.
  - **Storage:** only a cryptographic **hash** of the refresh token is persisted (`auth_sessions.refresh_token_hash`, unique) — see the M2.2 `auth_sessions` model in `backend/prisma/schema.prisma`. The plaintext token exists only transiently in the login/refresh response cookie.
  - **Rotation & revocation:** every refresh **rotates** the token: the presented session row is revoked (`revoked_at` set) and a new session row (new hash, new expiry) is created in the same transaction. Sessions are individually revocable (logout revokes the presented session; account deletion cascades via `ON DELETE CASCADE`). Expiry is enforced from `expires_at` in addition to revocation.
  - **Reuse handling:** if a presented refresh-token hash matches an already-revoked row (an old, rotated/logged-out token being replayed — possible theft), **all** of that user's refresh sessions are revoked and the request fails with a generic `401`. An unknown/expired hash likewise fails generically without distinguishing the cases (no account/session enumeration).
  - **Origin/CSRF protections:** the refresh cookie is HttpOnly + `SameSite=Lax` + `Secure` (production), CORS remains an explicit allowlist with no wildcard-with-credentials (SECURITY.md §7), and the refresh/logout endpoints additionally require a same-origin `Origin` check (a custom-header/origin requirement, never cookie presence alone) because cookie credentials are ambiently attached. Access-token endpoints are unaffected: they require the explicit Bearer header.
  - **Scope of M2.2:** this ADR decides the strategy and the schema columns it needs. Register/login/refresh/logout endpoints, cookie issuance, hashing choice for passwords (bcrypt vs argon2 — still to record when auth is implemented), and JWT middleware are **later M2 slices**, not M2.2.
- **Alternatives considered:** Bearer-only long-lived tokens in JS-accessible storage (rejected: XSS-exfiltratable and not server-side revocable — the trade-off SECURITY.md §1 required recording if chosen); JWT-valued refresh tokens stored/signed statelessly (rejected: cannot revoke/rotate server-side or detect reuse); storing plaintext refresh tokens (rejected outright: a DB leak would yield usable credentials — cf. Gmail-token rules in SECURITY.md §2).
- **Consequences:** (+) Short access-token lifetime bounds XSS/stolen-token windows; DB compromise yields only hashes; rotation + reuse-revokes-all detects replay; logout genuinely revokes. (−) Refresh requires a DB lookup/transaction per renewal and retained revoked rows until expiry (housekeeping is a later auth-slice concern); cookie auth adds the Origin/CSRF checks above; cross-site deployments must keep `SameSite`/CORS settings consistent (verified at deployment, M12). Timestamps/expiry in `auth_sessions` make this auditable without extra tables.
- **Revisit trigger:** Moving to a separate auth domain/subdomain topology, adopting token-binding/passkeys, or measured refresh-path DB load — any change requires a superseding ADR.

## ADR-015 — Database conventions: native enums, text for extensible fields, Prisma `@updatedAt` (OD-3, M2.2)

- **Status:** Accepted (M2.2)
- **Context:** DATABASE_DESIGN.md §1/§15 left three M2 decisions open: PostgreSQL enums vs `text`+CHECK, the `updated_at` maintenance mechanism, and how ownership/cross-table invariants are enforced. The M2.2 schema slice (`users`, `auth_sessions`) is where these conventions first become concrete; later tables (campaign/recipient/queue statuses etc.) must apply them consistently rather than per-table improvisation.
- **Decision:**
  - **Finite, controlled vocabularies → native PostgreSQL enums** in Prisma (e.g. future `campaigns.status`, `email_queue.status`, `campaign_recipients.status`, `suppression_list.reason`). Invalid values are rejected by the database itself, and Prisma surfaces them as types.
  - **Extensible categories → `text`:** event types, error categories, provider identifiers, and free-form/source fields (e.g. future `email_logs.event_type`, `oauth_accounts.provider`) stay `text`, validated/normalized in application code, so adding a value needs no schema migration.
  - **`updated_at` → Prisma `@updatedAt`** on mutable models (including `users` and `auth_sessions` in M2.2), instead of a DB trigger or manual app assignment. Caveat, accepted knowingly: `@updatedAt` is maintained by the Prisma client — raw SQL / other writers must set `updated_at` explicitly (our codebase uses Prisma queries; the queue claim in M8 is the known raw-SQL case and must handle it there).
  - **Ownership enforcement in the application:** FKs enforce existence/referential integrity in PostgreSQL; ownership consistency (row `user_id` matches the JWT-derived owner, cross-table owner matching at creation, transactional validation) is enforced in application queries/transactions per DATABASE_DESIGN.md §14 and ADR-009. No denormalized `user_id` or composite-FK machinery is added unless a later ADR shows the application checks are error-prone for a specific relation.
  - **Naming/identity conventions (first applied in M2.2):** tables/columns stay `snake_case` exactly as designed (`@@map`/`@map`); Prisma models/fields are idiomatic `PascalCase`/`camelCase`; primary keys are `@db.Uuid` with database-generated `gen_random_uuid()` (`@default(dbgenerated("gen_random_uuid()"))`) per DATABASE_DESIGN.md §1; timestamps are `timestamptz`.
- **Alternatives considered:** `text`+CHECK for everything (rejected for controlled statuses: weaker typing, CHECK edits are migrations anyway, Prisma enum types are lost); enums for everything (rejected for extensible fields: routine additions would need migrations); DB trigger for `updated_at` (rejected: invisible to Prisma clients, extra migration objects to maintain, and `@updatedAt` matches the ORM-first codebase); denormalized `user_id` + composite FKs everywhere (deferred: added complexity without measured need — DATABASE_DESIGN.md §14 keeps this as a recorded fallback via future ADR).
- **Consequences:** (+) Status integrity is DB-enforced where vocabularies are closed; extensible fields evolve without migrations; `updated_at` needs no trigger plumbing in normal Prisma writes. (−) Enum additions/changes later are migrations (plan status vocabularies carefully from M7/M8 designs); the raw-SQL `@updatedAt` caveat must be remembered in M8. The M2.2 models themselves contain no enum field yet (`auth_sessions` expresses revocation by `revoked_at`, not a status enum) — this ADR binds future tables, it does not invent fields for M2.2.
- **Revisit trigger:** A measured need to change a vocabulary's closed/open classification, adopting trigger-maintained timestamps for a raw-SQL-heavy table, or evidence that application-level ownership checks need composite-FK backing for a specific relation.

## Open / Proposed Decisions (resolve in named milestones, then append ADRs)

| # | Question | Target milestone |
|---|---|---|
| OD-1 | Monorepo layout & frontend/backend folder structure; shared-types strategy — **resolved (ADR-011: two standalone packages, no workspaces, no shared-types package, single CI workflow)** | M1 ✅ |
| OD-2 | JWT delivery (httpOnly cookie vs bearer storage) + refresh strategy (SECURITY.md §1) — **resolved (ADR-014: short-lived Bearer access JWT + opaque rotated refresh token in HttpOnly cookie, hash-only storage in `auth_sessions`, reuse revokes all user sessions)** | M2 ✅ |
| OD-3 | PG enum strategy; `updated_at` mechanism; ownership-invariant enforcement style (DATABASE_DESIGN §15) — **resolved (ADR-015: native PG enums for controlled vocabularies, `text` for extensible fields, Prisma `@updatedAt`, ownership enforced in app queries/transactions)** | M2 ✅ |
| OD-4 | Gmail OAuth scope list (send + tracking reads) | M3 |
| OD-5 | Queue parameters: batch size, lease duration, max attempts, backoff schedule, resume re-spacing rule | M8 |
| OD-6 | Scheduler choice per verified plan limits (Vercel Cron vs external) | M8/M12 |
| OD-7 | Resume storage backend (Vercel Blob vs object storage vs volume) | M5/M12 |
| OD-8 | Managed Postgres provider + pooling mode | M12 |
| OD-9 | Project license — **resolved (ADR-012: Apache License 2.0, © 2026 Debashis Behera and Soubhagya Behera; no NOTICE initially; no CLA/DCO)** | M-OSS ✅ |

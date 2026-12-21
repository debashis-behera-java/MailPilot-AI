# Architecture — MailPilot AI

## 1. High-Level Architecture

MailPilot AI is a multi-user web application: a React SPA talks to a Node/Express API; the API persists to PostgreSQL (via Prisma); Gmail is accessed server-side with OAuth tokens; scheduled sending is performed by a **database-backed queue** drained by short, idempotent invocations (Vercel Cron or an external scheduler calling a protected endpoint/function).

```mermaid
flowchart TB
    U[User browser]
    subgraph Vercel
        FE[React + Vite SPA<br/>Tailwind CSS]
        API[Express API<br/>Vercel Functions]
        PROC[Queue processor<br/>scheduled invocation]
    end
    DB[(PostgreSQL<br/>via Prisma)]
    STORE[Resume file storage<br/>owner-only access]
    SCHED[Vercel Cron / external scheduler]
    GMAIL[Gmail API<br/>Google OAuth 2.0]

    U --> FE
    FE -->|HTTPS + JWT| API
    API --> DB
    API --> STORE
    PROC --> DB
    PROC -->|encrypted tokens| GMAIL
    PROC -->|"attachments"| STORE
    SCHED -->|periodic protected call| PROC
    API -->|"OAuth flow"| GMAIL
```

Key properties:

- **All user data is owner-scoped.** Every table with user data carries `user_id`; every query filters by the authenticated owner.
- **The database is the queue.** `email_queue` rows are the durable record of work — restarts, deploys, and function timeouts cannot lose or duplicate work (lease + idempotency, §6).
- **No persistent worker is assumed.** Processing logic is a plain function (`processDueJobs`) that can run inside a Vercel Function today and a standalone worker tomorrow without redesign.

## 2. Frontend Architecture

- **Stack:** React + Vite + TypeScript + Tailwind CSS.
- **Type:** Single-page application served as static assets (target hosting: Vercel; no deployment exists yet — deployment is M12). All data via the JSON API; the frontend never holds Gmail tokens.
- **Structure:** M1 foundation implemented in `frontend/` — route-based shell (`layout → Home / Not Found`), a small API client module (`src/lib/apiClient.ts`, runtime-validated envelopes, whole-request timeout + caller cancellation), and shared layout components. Feature pages (auth, dashboard, recruiters, resumes, templates, campaigns, campaign detail/analytics, settings/Gmail connection) arrive per milestone (M2+); form-validation utilities come with the first forms.
- **Auth handling:** short-lived access JWT attached as `Authorization: Bearer …`, refresh via opaque token in an HttpOnly cookie per ADR-014/SECURITY.md §1 (the refresh token is never JS-accessible); on 401, clears session and redirects to login. Route guards are UX only — authorization is enforced server-side.
- **Responsibilities:** rendering, client validation, instant feedback, file-picker/upload UX, charts/counts from API responses. The frontend never decides sendability (suppression, quotas, token validity are server truths).

## 3. Backend Architecture

- **Stack:** Node.js + Express.js + TypeScript. **Target deployment:** Vercel Functions (serverless request handlers) behind a single API entry point. **M1 status:** transport-agnostic `createApp()` factory with local `listen()` only and no Vercel-specific code — the concrete Function adapter is M12 deployment work (ADR-010); no deployment exists yet.
- **Layering (target; M1 implements the `routes/` health route, the `middleware/` and `lib/` foundations — `services/`, `controllers/`, crypto, and mail layers arrive in their milestones):**
  - `routes/` — HTTP wiring only (method, path, auth/validation middleware).
  - `controllers/` (or route handlers) — request/response shaping.
  - `services/` — business logic: auth, gmail, recruiters/import, resumes, templates, campaigns, queue processing, tracking.
  - `middleware/` — auth (JWT), error handling, rate limiting, CORS, validation, request logging (redacted).
  - `lib/` — db (Prisma client), crypto (token encryption), mail (Gmail API client), logger, config/env validation.
- **Conventions:** Every protected route derives `userId` from the verified JWT — never trusts a client-supplied owner id. All queries are owner-filtered. Errors use the standard envelope (DEVELOPMENT_GUIDELINES.md).

## 4. Database Architecture

- **PostgreSQL + Prisma ORM.** Relational model fits the domain (users → templates/resumes/campaigns → recipients → queue → logs) and provides transactions, unique constraints, and row locking needed for a correct queue.
- Tables (planned): `users`, `auth_sessions`, `oauth_accounts`, `recruiters`, `resumes`, `email_templates`, `campaigns`, `campaign_recipients`, `email_queue`, `email_logs`, `suppression_list`. Full design: [DATABASE_DESIGN.md](DATABASE_DESIGN.md). **M2.2 status:** `backend/prisma/schema.prisma` defines `users` + `auth_sessions` only (generator + PostgreSQL datasource, shared client module) — **no migrations yet** (M2.3); the remaining tables land in their milestones.
- **Connection management in serverless:** use a pooling strategy appropriate to the managed provider (e.g. provider-side pooler / PgBouncer-style endpoint) and a single shared Prisma client per function instance. Exact provider and pool settings are deployment decisions to verify in M12 (see DEPLOYMENT.md open questions). **M2.1 (ADR-013):** runtime uses pooled `DATABASE_URL` via the module-scope singleton; Prisma migrations use the separate unpooled `DIRECT_URL` (`directUrl`) — the running API never reads `DIRECT_URL`, and no migration runs inside request handlers.
- **Migrations:** Prisma Migrate, applied deliberately (never auto-applied silently in production functions at request time).

## 5. Gmail Integration

- **Protocol:** Google OAuth 2.0 (authorization code flow with offline access to obtain a refresh token) + Gmail API (`users.messages.send`, and read operations for reply/bounce detection where scopes permit).
- **Token lifecycle:** refresh token stored **encrypted** in `oauth_accounts`; access tokens are obtained/cached appropriately and refreshed on expiry; revocation/disconnect deletes tokens and halts sending for that user.
- **Sending identity:** mail is sent *as the connected user* from their Gmail account — there is no shared sending pool and no SMTP password storage.
- **Quota respect:** Gmail API quotas and per-user sending limits are treated as hard constraints: on quota errors the processor defers work (backoff/reschedule), never retries aggressively or seeks alternate identities (EMAIL_DELIVERABILITY.md).

## 6. Scheduling Architecture

### 6.1 The serverless constraint (read this carefully)

Vercel Functions are **short-lived, stateless request handlers**. They:

- terminate after the request/response (or timeout),
- have no persistent in-memory state between invocations,
- cannot run a reliable `setInterval` loop, cron thread, or long-lived worker.

Therefore an in-memory timer is **never** an acceptable scheduling mechanism. Any design assuming "the server stays up and fires timers" is incorrect for this deployment target.

### 6.2 Database-backed queue + scheduled invocations

```mermaid
flowchart LR
    subgraph DB[PostgreSQL]
        Q[email_queue<br/>pending / leased / sent / failed]
        C[campaigns<br/>active / paused / cancelled]
    end
    CRON[Vercel Cron or external scheduler] -->|every N min| INV[Process-due-jobs invocation]
    INV -->|claim due rows<br/>FOR UPDATE SKIP LOCKED / lease| Q
    INV -->|check campaign active?| C
    INV -->|send via Gmail API| G[Gmail]
    INV -->|record outcome| L[email_logs]
```

How it works:

1. **Campaign start** materializes one `campaign_recipients` row per recipient and one `email_queue` row per recipient with `scheduled_at` spaced by the campaign interval (e.g. first now, then +interval, +2×interval, …).
2. **Scheduler tick:** Vercel Cron (subject to plan limits — verify; see DEPLOYMENT.md) or an external cron calls a protected processor endpoint/function periodically (frequency ≥ finest interval granularity needed, e.g. every 1–5 minutes subject to plan).
3. **Claim:** the processor atomically claims due rows (`scheduled_at <= now`, campaign active, status pending) using row locking / lease fields (`locked_at`, `locked_by`, lease expiry) so overlapping invocations never claim the same row. Stale leases (crashed invocations) become reclaimable after expiry — **recovery without duplicates via idempotency keys** (unique `dedupe_key` per campaign-recipient send; Gmail `threadId`/message-id recorded on success before marking sent where feasible — see SYSTEM_DESIGN failure flow).
4. **Send:** for each claimed row — load campaign/template/resume/recruiter, decrypt Gmail token, personalize, attach CV, call Gmail API.
5. **Record:** success → mark queue sent, recipient sent, write `email_logs`; failure → increment attempts, set `next_attempt_at` with backoff (bounded), or mark failed + log when attempts exhausted; quota errors → defer without burning attempts aggressively.
6. **Completion:** when no pending rows remain for an active campaign, mark campaign `completed`.

The processor entry point is a **plain function** with no Vercel-specific assumptions beyond the trigger, so extracting it into a standalone worker (long-running process with its own loop) later requires only a new trigger adapter — the queue, lease, and idempotency design is unchanged (ADR-007).

## 7. Deployment Architecture

```mermaid
flowchart TB
    DEV[Developers / GitHub] -->|push + PR| GH[GitHub repo<br/>main / develop]
    GH -->|Vercel Git integration| V[Vercel project]
    V --> FE1[Frontend static build]
    V --> FN[API as Vercel Functions]
    V --> CRON[Vercel Cron]
    FN --> PG[(Managed PostgreSQL)]
    CRON --> FN
    EXT[External scheduler<br/>fallback if cron limits bind] -.-> FN
```

- Frontend and API deploy from the same repository as two standalone packages (`frontend/`, `backend/` — layout decided in M1, see ADR-011 in [DECISIONS.md](DECISIONS.md); no npm workspaces).
- PostgreSQL is hosted by a managed provider chosen at deployment time (connection string via env; pooling per §4).
- Secrets live only in platform env vars (see SECURITY.md / DEPLOYMENT.md). Nothing secret is committed.
- Environments: at minimum production + preview/dev. Google OAuth redirect URIs must be registered per environment in Google Cloud Console.

Full procedure: [DEPLOYMENT.md](DEPLOYMENT.md).

## 8. Technology Choices & Trade-offs

| Choice | Rationale | Trade-off / watch-out |
|---|---|---|
| React + Vite + TS + Tailwind | Fast SPA DX, type safety, utility styling; team familiarity. | Client bundle/auth storage must follow SECURITY.md. (ADR-001) |
| Node + Express + TS | Simple, well-understood HTTP layer; easy Vercel Function adaptation. | Must discipline layering; no frameworks magic. (ADR-002) |
| PostgreSQL + Prisma | Relational integrity, transactions/row locks for queue correctness, type-safe client, migrations. | Serverless connection pooling needs care. (ADR-003, ADR-004) |
| Gmail API over SMTP | OAuth2 tokens (no password storage), per-user identity, quota/feedback signals, reply/thread data. | Token encryption + refresh lifecycle complexity. (ADR-005) |
| Vercel hosting | Integrated frontend+functions+cron, Git-driven deploys. | Function timeout/cron frequency limits shape scheduling granularity; verify plan limits. (ADR-006) |
| DB-backed queue over in-memory timers | Durable, idempotent, recoverable, portable to a real worker. | Polling latency = cron granularity; design/UI must not promise second-accurate sends. (ADR-007) |
| No Redis / paid AI (MVP) | Lower cost/complexity; Postgres locking suffices for MVP scale. | Revisit only with measured need + ADR. |

## 9. Architecture Rules for Implementers

1. Never schedule with in-memory timers; always via `email_queue` + `scheduled_at`.
2. Never send without an atomic claim (lock/lease) and a unique dedupe key.
3. Never trust client-supplied owner ids; filter every query by the JWT user.
4. Never store/log Gmail tokens or passwords in plaintext.
5. Never bypass Gmail quotas; defer on quota signals.
6. Keep `processDueJobs` transport-agnostic (cron endpoint today, worker tomorrow).
7. Record any deviation from this document as an ADR in DECISIONS.md first.

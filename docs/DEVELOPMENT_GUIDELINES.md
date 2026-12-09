# Development Guidelines — MailPilot AI

Conventions for all code (M1+). Documentation-only milestone M0 follows the same spirit: explicit, consistent, link-checked.

## 1. TypeScript Conventions

- **Strict mode on** (`strict: true`); no loosening without an ADR. Avoid `any` — prefer `unknown` + narrowing, generics, or precise types. Justify any `as` cast at the boundary.
- Types for API contracts are shared/derived (single source; frontend mirrors backend shapes via generated types or explicit interfaces kept in sync by tests — approach fixed in M1).
- ES modules; named exports preferred; default exports only where idiomatic (entry points).
- Functions small and single-purpose; pure logic separated from I/O for testability (unit-testable services — see TESTING_STRATEGY.md).

## 2. Folder Organization (planned — finalized in M1)

```text
apps/ or src layout (M1 decision, recorded in DECISIONS.md)
  frontend/ (or web/)   React + Vite app
  backend/  (or server/) Express API + processor
docs/                   this documentation set
.github/                templates
```

Backend layering (ARCHITECTURE.md §3): `routes → services → lib (prisma, gmail, crypto, logger, config)`. Routes do HTTP only; services own business rules; the queue processor (`processDueJobs`) is a service usable from both the cron endpoint and a future worker.

Frontend: pages per route, shared `components/`, an `api/` client, and validation utilities mirroring server rules. No business invariants (suppression, quotas, ownership) decided client-side.

## 3. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Files (TS modules) | `kebab-case.ts(x)` (or PascalCase for React components) | `campaign-service.ts`, `CampaignCard.tsx` |
| Functions/variables | `camelCase` | `processDueJobs`, `scheduledAt` |
| Types/interfaces | `PascalCase`, no `I` prefix | `Campaign`, `QueueJob` |
| DB tables/columns | `snake_case` plural tables | `campaign_recipients`, `created_at` |
| Env vars | `SCREAMING_SNAKE_CASE` | `TOKEN_ENCRYPTION_KEY` |
| Branches/commits | `feature/…`, `fix/…`, `docs/…`, `refactor/…`, `test/…`, `chore/…`; conventional commits (COLLABORATION.md §2/§4) | `feature/campaign-pause`, `fix(queue): …` |

## 4. Error Handling

- **Server:** services throw typed/domain errors (or return result objects with explicit error categories); route/controller layer maps them to the standard envelope + HTTP status (API_DOCUMENTATION.md §11). Unexpected errors → `500 INTERNAL_ERROR` with a generic client message; details (sanitized) only in server logs.
- **Never** leak stack traces, SQL, provider payloads with secrets, or token material to clients.
- **Queue processor:** per-row failure isolation — one bad row never aborts the batch; every outcome is logged (event type + category + sanitized message) and reflected in row/recipient state.
- **Frontend:** API errors render from `error.code`/`message`; forms show field errors inline; destructive actions confirm; no silent failure states.

## 5. API Response Conventions

- Success: `{ "success": true, "data": … }`. Error: `{ "success": false, "error": { "code", "message", "details?" } }`.
- Lists: `{ "items": [...], "total": n, "page": …, "limit": … }` inside `data` (pagination params fixed in M4).
- Status codes: 200 read/update, 201 create, 204 only where no body is meaningful (rare here), 401 unauthenticated, 404 missing/not-owned, 409 conflicts/state, 413 oversized upload, 422 validation, 429 rate-limited, 502 upstream (Google), 500 internal.
- Timestamps: ISO 8601 UTC strings. Ids: UUID strings. No null-vs-missing ambiguity: document nullable fields in the endpoint (M-implementation tests assert shapes).

## 6. Database Conventions

- Prisma schema is the code source of truth once created (M2); this repo's DATABASE_DESIGN.md stays the design intent — update both together, PR-reviewed.
- Migrations: descriptive names (`add_email_queue_leases`), reviewed like code; never edited after merge (new migration instead). No auto-migrate at runtime in production.
- Every query owner-scoped (`user_id` filter from JWT). Transactions for multi-row writes (import, campaign creation). Queue claims use locking/leases (SYSTEM_DESIGN §7) — no naive `findMany`+update patterns for claiming.
- Naming/types per DATABASE_DESIGN.md §1. Indexes added with query evidence (mention in PR), not speculative.

## 7. Logging

- Structured logger (JSON in production): `timestamp, level, correlationId, context(ids), event/outcome, errorCategory`. Levels: `error` (action needed), `warn` (deferred/retryable), `info` (normal business events), `debug` (dev only).
- **Redaction is mandatory** (SECURITY.md §9): passwords, hashes, JWTs, tokens (plain/cipher), secrets, auth headers, upload contents, and excess PII never reach logs. When in doubt, log an id, not a value.
- Request logging middleware assigns/propagates correlation ids; processor runs log batch summaries (claimed/sent/deferred/failed) per invocation.

## 8. Testing Requirements

- Tests land in the same PR as the code (TESTING_STRATEGY.md obligations per milestone). CI must be green to merge; skipped tests require a linked issue + STATUS note — never silent.
- Test data: factories/fixtures; no real credentials, emails, or resumes in tests (mock Gmail; ephemeral test DB).

## 9. Documentation Update Requirements

Each PR updates, as applicable: `docs/STATUS.md` (always after completing work), `docs/PLANNING.md` (task changes), `docs/API_DOCUMENTATION.md` (endpoint changes), `docs/DATABASE_DESIGN.md` (schema intent), `docs/DECISIONS.md` (ADR for significant choices), `CHANGELOG.md` (user-visible changes). Internal links between docs must remain valid — check before opening the PR.

## 10. Git & Pull Request Conventions

Mandatory for every change (full workflow: COLLABORATION.md §1–§5, CONTRIBUTING.md, AGENTS.md §4.5):

- **Never push/commit directly to `main` or `develop`; never force-push; never bypass review; never auto-merge.** These branches are *policy*-protected by documented workflow; GitHub-enforced branch protection/rulesets are separate and currently **unverified** — never claim GitHub blocks direct pushes until verified (COLLABORATION.md §1).
- Work on a topic branch from up-to-date `develop`: `feature/<name>`, `fix/<name>`, `docs/<name>`, `refactor/<name>`, `test/<name>`, `chore/<name>`. Every pushed branch gets a PR.
- PR targets: **`develop`** for all normal work; **`main`** only for approved release PRs (`develop` → `main`, review + passing checks required).
- Every PR completes the [.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md) sections, links its issue/milestone, and requests review under the **symmetric policy** (COLLABORATION.md §5): Debashish (`debashis-behera-java`) authors → Soubhagya (`soubhagya-behera`) reviews; Soubhagya authors → Debashish reviews; author never self-approves. Verify the selected reviewer has repository access before requesting; never substitute a reviewer without authorization; if GitHub refuses the request, stop and report to the owner. (AGENTS.md §4.5 is the nine-step agent workflow; COLLABORATION.md §3 is the detailed sixteen-step workflow.)
- Before pushing: review the complete diff and check for secrets/unintended files; commit conventionally (`feat(scope): …`, `fix/…`, `docs(…)`, `test(…)`, `refactor(…)`, `chore(…)`).
- A task is not submitted until the PR exists, is verified accessible, and review was requested. If auth/permissions prevent PR creation, report the exact failure — never claim success.

## 11. Dependencies

Minimal, justified, audited (SECURITY.md §10). Adding one = DECISIONS.md entry (or ADR), `package.json` diff reviewed, and `npm audit` clean of criticals for release.

# API Documentation — MailPilot AI

> **Implementation status (M1 complete, 2026-12-09):** `GET /api/v1/health` is **implemented** (backend PR #2) in the standard envelope below, with the actual error codes `NOT_FOUND`, `INVALID_JSON`, `VALIDATION_ERROR`, and `INTERNAL_ERROR` emitted by the M1 backend. **Every other endpoint below remains PLANNED** for its milestone (M2–M10) and must not be assumed to exist. This document is the contract implementation must follow; deviations require updating this file in the same PR (+ ADR if architectural).

## 1. Conventions

- **Base path:** `/api/v1` (versioning decided here; adjust only via ADR).
- **Format:** JSON for request/response bodies, except multipart file uploads (CSV, resume) and resume downloads.
- **Auth:** `Authorization: Bearer <JWT>` on all endpoints except register/login/health and the OAuth callback. The queue-processor endpoint instead requires a scheduler secret header (see §9).
- **Response envelope (success):**

```json
{ "success": true, "data": { } }
```

- **Response envelope (error):**

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Human-readable summary", "details": { } }
}
```

Never return stack traces, SQL, tokens, or password hashes. Full rules: [DEVELOPMENT_GUIDELINES.md](DEVELOPMENT_GUIDELINES.md).

- **Ownership:** ids in paths/bodies are always resolved **and** owner-checked server-side. Cross-user ids → `404` (preferred, to avoid confirming existence) per SECURITY.md.
- `TBD` below means "finalized during that milestone's implementation/tests" — not "invented now."

## 2. Health

### `GET /health` — implemented (M1)

Full path with the §1 base prefix: **`GET /api/v1/health`**.

- **Purpose:** liveness probe for hosting/monitoring.
- **Auth:** none. Dependency-free in M1: process liveness only — no database or external service is contacted.
- **Response 200:** `{ "success": true, "data": { "status": "ok" } }` (no internal details). Responses also carry an `x-request-id` correlation header (backend `requestLogger` middleware).

## 3. Authentication

### `POST /auth/register` — planned (M2)

- **Auth:** none. Rate-limited.
- **Request:** `{ "name": "string", "email": "user@example.com", "password": "string" }`
- **Response 201:** `{ "success": true, "data": { "user": { "id": "uuid", "name": "...", "email": "..." } } }`
- **Errors:** `409 EMAIL_TAKEN` (generic wording), `422 VALIDATION_ERROR`, `429 RATE_LIMITED`.

### `POST /auth/login` — planned (M2)

- **Auth:** none. Rate-limited.
- **Request:** `{ "email": "...", "password": "..." }`
- **Response 200:** `{ "success": true, "data": { "accessToken": "jwt", "user": { … } } }`
- **Errors:** `401 INVALID_CREDENTIALS` (same message for unknown email / wrong password), `429 RATE_LIMITED`.

### `POST /auth/logout` — planned (M2)

- **Auth:** JWT.
- **Response 200:** `{ "success": true, "data": { "loggedOut": true } }` (client discards token; server denylist only if adopted in M2).

### `GET /auth/me` — planned (M2)

- **Auth:** JWT.
- **Response 200:** `{ "success": true, "data": { "user": { "id", "name", "email" } } }`

## 4. Gmail Connection

### `GET /gmail/auth-url` — planned (M3)

- **Auth:** JWT.
- **Purpose:** returns the Google consent URL (CSRF `state`, offline access, least-privilege scopes).
- **Response 200:** `{ "success": true, "data": { "authUrl": "https://accounts.google.com/…" } }`

### `GET /gmail/callback?code&state` — planned (M3)

- **Auth:** state-validated (browser redirect from Google); not a Bearer call.
- **Purpose:** exchanges code, encrypts + stores tokens, redirects to the app.
- **Errors:** `400 INVALID_STATE`, `502 GOOGLE_EXCHANGE_FAILED` (no token material in messages/logs).

### `GET /gmail/status` — planned (M3)

- **Auth:** JWT.
- **Response 200:** `{ "success": true, "data": { "connected": true, "provider": "google", "connectedAt": "iso", "scopes": ["…"] } }` — never token values.

### `DELETE /gmail/disconnect` — planned (M3)

- **Auth:** JWT. Revokes/deletes stored tokens; active campaigns for the user cannot send until reconnected (processor defers with `auth_error` logs).
- **Response 200:** `{ "success": true, "data": { "connected": false } }`

## 5. Recruiters

### `GET /recruiters?search=&page=&limit=` — planned (M4)

- **Auth:** JWT. Owner-scoped list with pagination (defaults/limits finalized in M4).
- **Response 200:** `{ "success": true, "data": { "items": [ {recruiter} ], "total": 0, "page": 1, "limit": 20 } }`

### `POST /recruiters/import` — planned (M4, multipart)

- **Auth:** JWT. Form field: `file` (CSV). Size/row limits per SECURITY.md.
- **Request example:** `multipart/form-data` with CSV columns `email,first_name,last_name,company,role,linkedin_url,notes` (minimum `email`; exact header mapping finalized in M4).

```csv
email,first_name,last_name,company,role
jane@acme.com,Jane,Doe,Acme,Recruiter
```

- **Response 200:** `{ "success": true, "data": { "imported": 1, "duplicates": ["a@b.com"], "errors": [ { "row": 3, "reason": "invalid email" } ] } }`
- **Errors:** `400 INVALID_FILE`, `413 FILE_TOO_LARGE`, `429 RATE_LIMITED`.

### `GET /recruiters/:id` · `PATCH /recruiters/:id` · `DELETE /recruiters/:id` — planned (M4)

- **Auth:** JWT + ownership. `PATCH` accepts updatable fields; email change re-checks per-user uniqueness (`409 EMAIL_TAKEN`). Cross-user id → `404`.

## 6. Resumes

### `GET /resumes` — planned (M5) · `POST /resumes` — planned (M5, multipart)

- **Auth:** JWT. `POST` fields: `file`, optional `displayName`. Type/size validated (SECURITY.md).
- **Response 201 (POST):** `{ "success": true, "data": { "resume": { "id", "displayName", "mimeType", "sizeBytes", "createdAt" } } }`

### `GET /resumes/:id/download` — planned (M5)

- **Auth:** JWT + ownership. Streams file (or redirects to a short-lived signed URL — implementation choice in M5, recorded in PR). Non-owners → `404`.

### `DELETE /resumes/:id` — planned (M5)

- **Auth:** JWT + ownership. `409 RESUME_IN_USE` if referenced by a non-terminal campaign (per DATABASE_DESIGN rule).

## 7. Email Templates

### `GET /templates` · `POST /templates` — planned (M6)

- **Auth:** JWT.
- **POST request:** `{ "name": "...", "subject": "Hello {{firstName}}", "body": "…" }`
- **Response 201:** `{ "success": true, "data": { "template": { "id", "name", "subject", "body", … } } }`

### `GET /templates/:id` · `PATCH /templates/:id` · `DELETE /templates/:id` — planned (M6)

- **Auth:** JWT + ownership. Delete → `409 TEMPLATE_IN_USE` while referenced by non-terminal campaigns (mirror of resumes).

Template placeholder vocabulary (`{{firstName}}`, `{{company}}`, …) is finalized in M6 tests; unknown/missing placeholders cause a per-recipient render failure at send time (logged), never a silent raw send.

## 8. Campaigns

### `GET /campaigns?status=` · `POST /campaigns` — planned (M7)

- **Auth:** JWT.
- **POST request:**

```json
{
  "name": "Q1 outreach",
  "templateId": "uuid",
  "resumeId": "uuid",
  "recruiterIds": ["uuid", "…"],
  "intervalMinutes": 15,
  "startsAt": "2026-01-15T09:00:00Z"
}
```

- **Response 201:** `{ "success": true, "data": { "campaign": { "id", "status": "draft", … }, "counts": { "eligible": 40, "suppressed": 2, "invalid": 1 } } }`
- **Errors:** `422 VALIDATION_ERROR`, `404 NOT_FOUND` (unowned template/resume/recruiter), `409 SUPPRESSION_CONFLICT` only if strict mode is adopted (default: exclude + report).

### `GET /campaigns/:id` — planned (M7) — campaign detail incl. recipients (paginated).

### `PATCH /campaigns/:id` — planned (M7) — draft-only edits (name/template/resume/interval/recipients); non-draft edits → `409 INVALID_STATE`.

### `POST /campaigns/:id/start` · `/pause` · `/resume` · `/cancel` — planned (M7/M8)

- **Auth:** JWT + ownership.
- **Semantics:** `start`: draft→active (+ materialize/validate queue); `pause`: active→paused; `resume`: paused→active (remaining rows re-spaced per SYSTEM_DESIGN §10 rule fixed in M8); `cancel`: active/paused→cancelled (terminal).
- **Response 200:** `{ "success": true, "data": { "campaign": { "id", "status": "paused" } } }`
- **Errors:** `409 INVALID_STATE` for illegal transitions (e.g. resume a completed campaign).

### `GET /campaigns/:id/recipients?status=` — planned (M8/M10)

- **Auth:** JWT + ownership. Paginated per-recipient status list (`queued/sending/sent/failed/bounced/replied/…`).

### `GET /campaigns/:id/analytics` — planned (M10)

- **Auth:** JWT + ownership.
- **Response 200:**

```json
{ "success": true, "data": { "total": 42, "sent": 30, "failed": 2, "bounced": 1, "replied": 5, "pending": 4 } }
```

Counts only — no fabricated open/click metrics.

## 9. Queue Processor (internal)

### `POST /internal/process-due-jobs` — planned (M8)

- **Auth:** scheduler secret header (e.g. `x-cron-secret`, compared timing-safely) — **not** a user JWT. Secret from env only.
- **Purpose:** claim due jobs, send via Gmail, record outcomes (SYSTEM_DESIGN §6–8). Idempotent: safe to invoke concurrently/ repeatedly.
- **Response 200:** `{ "success": true, "data": { "claimed": 3, "sent": 2, "deferred": 1, "failed": 0 } }`
- **Errors:** `401 UNAUTHORIZED` (bad secret), `500 PROCESSOR_ERROR` (partial progress still recorded per-row; details in logs, redacted).

This endpoint is the seam that later becomes a standalone worker entry point. It is never exposed to end-user credentials.

## 10. Suppression List

### `GET /suppression` · `POST /suppression` · `DELETE /suppression/:id` — planned (M7+ hardening)

- **Auth:** JWT + ownership.
- **POST request:** `{ "email": "optout@example.com", "reason": "opt_out" }` → `201`.
- **Purpose:** manual opt-out management; bounced addresses are added automatically by the processor/tracker (M9/M10).

## 11. Error Codes (planned vocabulary)

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 | Body/params failed validation (`details` lists fields) |
| `INVALID_CREDENTIALS` | 401 | Login failed (generic) |
| `UNAUTHORIZED` | 401 | Missing/invalid JWT or scheduler secret |
| `FORBIDDEN` | 403 | Authenticated but not permitted (rare; cross-user reads prefer 404) |
| `NOT_FOUND` | 404 | Missing or not-owned resource |
| `EMAIL_TAKEN` | 409 | Email already registered/owned |
| `INVALID_STATE` | 409 | Illegal lifecycle transition |
| `RESUME_IN_USE` / `TEMPLATE_IN_USE` | 409 | Referenced by a non-terminal campaign |
| `INVALID_FILE` | 400 | Bad CSV/resume upload |
| `FILE_TOO_LARGE` | 413 | Upload exceeds limits |
| `RATE_LIMITED` | 429 | Too many requests |
| `GMAIL_NOT_CONNECTED` | 409 | Send/start attempted without a Gmail connection |
| `GOOGLE_EXCHANGE_FAILED` | 502 | OAuth code exchange failed |
| `INTERNAL_ERROR` | 500 | Unexpected server error (no internals leaked) |

## 12. Endpoint Status Summary

**Implemented:** health (`GET /api/v1/health`, M1). **Planned:** every other endpoint above. Implementation milestones: auth M2 · Gmail M3 · recruiters M4 · resumes M5 · templates M6 · campaigns M7 · queue M8 · sending M9 · tracking M10 · hardening M11.

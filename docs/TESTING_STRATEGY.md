# Testing Strategy — MailPilot AI

Testing is built alongside each milestone (AGENTS.md rule 8); M11 is a hardening pass, not the first time tests appear. **No test may be skipped silently and no build error hidden** — failures are reported and either fixed or escalated as blockers in `docs/STATUS.md`.

Tooling (final selection in M1, recorded in DECISIONS.md if non-default): a TypeScript-friendly runner (e.g. Vitest or Jest) for unit/integration/API tests, a test PostgreSQL (container/ephemeral) for database tests, and Playwright (or equivalent) for E2E. Exact tools are an M1 decision — this document fixes *coverage obligations*, not brand names.

## 1. Unit Tests

- Pure logic: placeholder rendering, email normalization/validation, interval→schedule computation, backoff calculation, error-envelope shaping, config validation.
- Services with mocked boundaries: auth (hash/verify via fake hasher), Gmail service (mocked Google client), suppression checks.
- Rule: every new service function gets unit tests in the same PR.

## 2. Integration Tests

- API ↔ database (real Postgres test instance): register→login→me; recruiter CRUD + import transactionality; template/resume CRUD ownership; campaign creation materialization (recipients + queue rows + counts incl. suppressed exclusions).
- Middleware: JWT verification failures, validation errors, error envelope shape.
- Resumes: upload validation (type/size) + owner-only download against test storage.

## 3. API Tests (contract)

- Every endpoint in API_DOCUMENTATION.md gets request/response contract tests: success shape, status codes, error codes (`VALIDATION_ERROR`, `NOT_FOUND` cross-user, `409` transitions, `429`).
- **Multi-user isolation suite (critical):** for every user-owned resource, user B requesting user A's resource by id must receive `404` and no data — parameterized across resources (recruiters, resumes, templates, campaigns, suppression, Gmail status).
- Pagination/filtering behavior and envelope consistency are asserted, not eyeballed.

## 4. Database Tests

Constraints & integrity (against the real schema once M2 lands it):

- Unique constraints: `users.email`, `oauth_accounts(user_id,provider)`, `recruiters(user_id,email)`, `campaign_recipients(campaign_id,recruiter_id)`, `email_queue.dedupe_key` (+ one queue row per recipient), `suppression_list(user_id,email)`.
- FK behavior: cascades/restricts per DATABASE_DESIGN (user deletion; resume/template-in-use deletes).
- CHECK constraints (interval > 0, attempts ≥ 0, positive file size).
- Migration tests: migrations apply cleanly from empty DB; no destructive surprise on re-run.

## 5. OAuth Tests

- State nonce: mismatch/missing/expired state rejected; callback binds to the initiating user.
- Code exchange with a **mocked** Google token endpoint (never real credentials in tests): tokens persisted **encrypted** (assert ciphertext ≠ plaintext and decrypt-roundtrip works with the test key); plaintext never appears in DB rows, API responses, or logs.
- Refresh flow: expired access token → refresh called once → send proceeds; invalid grant → connection marked unusable, sends deferred (`auth_error`), user-facing reconnect prompt state.
- Disconnect: tokens deleted; subsequent send attempts defer/fail honestly.

## 6. Queue Processing Tests

The heart of reliability — tested against a real (test) database:

- **Claim correctness:** due rows claimed once; concurrent processors (parallel invocations) never claim the same row (`SKIP LOCKED`/lease behavior proven under concurrency).
- **Idempotency:** re-running processing, replaying a tick, or reclaiming after a simulated crash mid-batch produces **no duplicate sends** (mock Gmail counts calls per `dedupe_key`).
- **Lease recovery:** a row stuck in `processing` past lease expiry becomes claimable; a fresh lease is not stolen.
- **Retry/backoff:** retryable failures increment attempts, set `next_attempt_at` by the backoff schedule, and eventually land in `failed` (+ log) at the cap; quota errors defer without burning attempts aggressively.
- **State bookkeeping:** success → queue `sent`, recipient `sent`, log row with Gmail message/thread ids; campaign auto-completes when its queue drains.
- **Pause/cancel races:** rows of paused/cancelled campaigns are never claimed; an in-flight row finishing after pause is handled per SYSTEM_DESIGN (tested explicitly).

## 7. Scheduling Tests

- Interval spacing: campaign with interval N produces `scheduled_at` values spaced N minutes (asserted in DB rows, tolerant of tick granularity by design).
- Clock control: processor only sends rows with `scheduled_at <= now`; future rows untouched; `starts_at` in the future delays first send.
- Resume re-spacing rule (SYSTEM_DESIGN §10) verified against the M8-fixed behavior.

## 8. Security Tests

- AuthZ isolation suite (§3) — release-blocking.
- Password hashing: stored value is a hash; login accepts correct/rejects incorrect; hashes absent from all API payloads.
- Token encryption at rest (§5) + log redaction scan: captured logs from auth/OAuth/send flows contain no passwords, tokens, secrets, or `Authorization` headers.
- Upload abuse: oversized files, wrong MIME/extension/magic bytes, CSV with malformed/oversized rows, path-traversal filenames — all rejected safely.
- Rate limiting: auth endpoints throttle; processor endpoint rejects bad/missing secret.
- Input validation fuzz-ish cases: oversized bodies, wrong types, unknown fields, injection-shaped strings (stored inertly, queries parameterized).

## 9. E2E Tests

Happy-path journeys in a real browser against a seeded test stack (mocked Gmail):

1. Register → connect Gmail (mock OAuth) → import CSV (incl. duplicate/invalid rows report) → upload resume → create template → create campaign → start → advance clock/tick processor → assert sent + analytics.
2. Pause mid-campaign → assert no further sends → resume → remaining recipients sent.
3. Bounce path: eligible recipient suppressed after bounce signal → excluded from next campaign creation report.
4. Cross-user UI/API isolation spot-checks.

E2E runs in CI (M1 pipeline) on every PR where feasible; flaky E2E is fixed or quarantined **visibly** (issue + STATUS note) — never silently skipped.

## 10. Milestone → Test Obligations (summary)

| Milestone | New tests required |
|---|---|
| M1 | Smoke: app builds, `/health`, test runner + CI wired |
| M2 | Auth unit/integration/API + isolation basics; DB constraint tests |
| M3 | OAuth suite (§5) |
| M4 | CSV import (valid/dup/invalid, limits) + recruiter CRUD/isolation |
| M5 | Resume upload validation/storage/ownership tests |
| M6 | Template CRUD + rendering unit tests |
| M7 | Campaign creation materialization, suppression exclusion, lifecycle transitions |
| M8 | Queue/scheduling suites (§6–7) incl. concurrency |
| M9 | Gmail send path with mocked API: personalization, attachment, error mapping |
| M10 | Tracking: logs, analytics counts, bounce→suppression, reply-detection (mocked threads) |
| M11 | Security suite hardening (§8), dependency audit gate, full regression |
| M12 | Production smoke (§DEPLOYMENT checklist) |

## 11. Definition of Done (testing)

A change is done when: its tests exist and pass, the full relevant suite passes in CI, no test was skipped/deleted to force green, and the PR reports commands + results (AGENTS.md §5). "Works on my machine" is not evidence.

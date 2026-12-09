# Requirements — MailPilot AI

This document defines what MailPilot AI must do. Feature-level detail lives in [SYSTEM_DESIGN.md](SYSTEM_DESIGN.md); milestone mapping lives in [PLANNING.md](PLANNING.md). Requirement IDs (`FR-*`, `NFR-*`) are used for traceability in issues, tests, and PRs.

## 1. Functional Requirements

### 1.1 Authentication & Accounts

| ID | Requirement | MVP |
|---|---|---|
| FR-AUTH-01 | A visitor can register with email + password (validated, hashed). | ✅ |
| FR-AUTH-02 | A registered user can log in and receive a JWT-based session. | ✅ |
| FR-AUTH-03 | Passwords are hashed with a strong adaptive algorithm (e.g. bcrypt/argon2); never stored or logged in plaintext. | ✅ |
| FR-AUTH-04 | A user can log out; the session/token is invalidated client-side and rejected where server-side revocation applies. | ✅ |
| FR-AUTH-05 | Auth endpoints are rate-limited and return generic errors (no account-enumeration). | ✅ |
| FR-AUTH-06 | A user can view/update basic profile fields (name, email display). | ✅ |

### 1.2 Gmail Connection (Google OAuth 2.0)

| ID | Requirement | MVP |
|---|---|---|
| FR-GMAIL-01 | A logged-in user can connect Gmail via Google OAuth 2.0 with least-privilege scopes needed to send mail and (where supported) read reply/bounce signals. | ✅ |
| FR-GMAIL-02 | Access/refresh tokens are stored **encrypted at rest** (never plaintext) and scoped per user. | ✅ |
| FR-GMAIL-03 | The backend can refresh an expired access token using the stored refresh token. | ✅ |
| FR-GMAIL-04 | A user can disconnect Gmail; stored tokens are revoked/deleted and sending stops. | ✅ |
| FR-GMAIL-05 | If the Gmail connection is missing/expired/revoked, campaign sending pauses with a clear, actionable error (no silent failures, no fake "sent"). | ✅ |
| FR-GMAIL-06 | Sending uses the Gmail API (not SMTP passwords) as the primary integration. | ✅ |

### 1.3 Recruiters & CSV Import

| ID | Requirement | MVP |
|---|---|---|
| FR-REC-01 | A user can upload a CSV of recruiters (at minimum: email; optionally name, company, role, notes/linkedin). | ✅ |
| FR-REC-02 | Import validates every row (email format, required fields), reports per-row errors, and never silently drops malformed data. | ✅ |
| FR-REC-03 | Import deduplicates within the file and against existing records for that user; duplicates are reported/skipped deterministically. | ✅ |
| FR-REC-04 | Recruiters are listable, searchable, viewable, editable, and deletable — strictly scoped to the owning user. | ✅ |
| FR-REC-05 | Recruiters on the user's suppression list are flagged and excluded from campaigns by default. | ✅ |
| FR-REC-06 | Uploads enforce size/row limits and file-type checks (see SECURITY.md). | ✅ |

### 1.4 Resumes

| ID | Requirement | MVP |
|---|---|---|
| FR-RES-01 | A user can upload a resume/CV file (validated type/size; MVP formats defined in SECURITY.md, e.g. PDF). | ✅ |
| FR-RES-02 | A user can list, rename, select (default), and delete their resumes. | ✅ |
| FR-RES-03 | A campaign references exactly one selected resume to attach to outgoing mail. | ✅ |
| FR-RES-04 | Files are stored outside git; access is owner-only (signed/authorized downloads only). | ✅ |

### 1.5 Email Templates

| ID | Requirement | MVP |
|---|---|---|
| FR-TPL-01 | A user can create, edit, delete, and list reusable templates (subject + body). | ✅ |
| FR-TPL-02 | Templates support placeholders (e.g. `{{firstName}}`, `{{company}}`, `{{role}}`) replaced per recipient at send time. | ✅ |
| FR-TPL-03 | Personalization failures (missing data) are surfaced, never silently sent with raw placeholders. | ✅ |
| FR-TPL-04 | Templates are strictly per-user. | ✅ |

### 1.6 Campaigns

| ID | Requirement | MVP |
|---|---|---|
| FR-CAMP-01 | A user can create a campaign: name, template, resume, recipient set (selected recruiters/import batch), interval (minutes: e.g. 5/10/15/30), optional start time. | ✅ |
| FR-CAMP-02 | Campaigns have a lifecycle: `draft → scheduled/active → paused → resumed → completed / cancelled / failed`. | ✅ |
| FR-CAMP-03 | A user can pause, resume, and cancel a campaign; effects apply without duplicate or lost sends (see SYSTEM_DESIGN). | ✅ |
| FR-CAMP-04 | A user can edit a draft campaign; editing a running campaign's recipients/template/resume is restricted (documented rules in SYSTEM_DESIGN). | ✅ |
| FR-CAMP-05 | Campaign creation materializes per-recipient queue entries deterministically (idempotent — re-creating/retries never duplicate). | ✅ |
| FR-CAMP-06 | Suppressed/bounced/opted-out recipients are excluded or blocked with visible reasons. | ✅ |

### 1.7 Scheduling & Sending Queue

| ID | Requirement | MVP |
|---|---|---|
| FR-SEND-01 | Emails are sent on schedule by a **database-backed queue** processed by short scheduled invocations (cron/external scheduler) — never in-memory timers as the mechanism of record. | ✅ |
| FR-SEND-02 | Each recipient email is sent at most once per campaign recipient record; processing is **idempotent** (safe to retry/replay). | ✅ |
| FR-SEND-03 | Due jobs are claimed with locking (e.g. `SELECT … FOR UPDATE SKIP LOCKED` or lease fields) so concurrent invocations never double-send. | ✅ |
| FR-SEND-04 | Failures retry with bounded attempts and backoff; exhausted jobs land in a failed state with a logged reason. | ✅ |
| FR-SEND-05 | Gmail quota/rate-limit responses (e.g. 429/403 quota) cause deferral, not failure-spam or limit evasion. | ✅ |
| FR-SEND-06 | The selected CV is attached to each outgoing email. | ✅ |
| FR-SEND-07 | The worker logic is independently deployable as a dedicated process later without redesign (queue + lease design). | ✅ (design) |

### 1.8 Tracking & Analytics

| ID | Requirement | MVP |
|---|---|---|
| FR-TRK-01 | Per-recipient status is tracked: `queued, sending, sent, failed, bounced, replied` (replied/bounced only where Gmail data supports it — otherwise "unknown", never fabricated). | ✅ |
| FR-TRK-02 | Every send attempt and outcome is recorded in email logs (timestamps, Gmail message id when available, error category — no secrets/PII beyond need). | ✅ |
| FR-TRK-03 | Campaign analytics show counts/rates: total, sent, failed, bounced, replied, pending. | ✅ |
| FR-TRK-04 | Bounced/invalid addresses are added to the suppression list and excluded thereafter. | ✅ |
| FR-TRK-05 | Reply detection approach and its limitations are documented honestly (thread/message matching; polling-based, best-effort). | ✅ |

### 1.9 Suppression & Opt-Out

| ID | Requirement | MVP |
|---|---|---|
| FR-SUP-01 | A per-user suppression list stores email + reason (bounce, complaint, manual opt-out, invalid) + timestamp + source. | ✅ |
| FR-SUP-02 | Users can view and manually add/remove suppression entries (removal requires explicit action). | ✅ |
| FR-SUP-03 | Campaign creation/sending checks suppression before enqueue/send. | ✅ |

## 2. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 Security | JWT auth, hashed passwords, encrypted OAuth tokens, parameterized queries (Prisma), input validation, rate limiting, locked-down CORS, owner-scoped authorization on every query. |
| NFR-02 Privacy | Minimal PII collection; no secrets/PII in logs; user data deletable; files never committed to git. |
| NFR-03 Reliability | Idempotent queue processing, bounded retries with backoff, lease/locking, crash-safe state transitions, no duplicate sends on replay. |
| NFR-04 Scalability (MVP) | Design supports many users concurrently via independent queue claims; throughput bounded by Gmail/variable cron limits — documented, not hidden. |
| NFR-05 Maintainability | TypeScript strict, documented folder/naming/error conventions, ADRs for significant decisions, tests per TESTING_STRATEGY. |
| NFR-06 Observability | Structured logging (request/job ids, outcome, error category) with secret/PII redaction; health endpoint. |
| NFR-07 Portability | Worker logic deployable independently of Vercel Functions; no hard dependency on Redis or paid services for MVP. |
| NFR-08 Accessibility/UX (basic) | Frontend is responsive; forms show validation and API errors clearly; destructive actions confirm. |
| NFR-09 Responsible delivery | Respect Gmail quotas/policies; suppression + dedupe enforced; no inbox-placement guarantees anywhere in product copy. |
| NFR-10 Documentation | Every milestone updates STATUS/PLANNING; architecture changes require ADRs; no functionality claimed before implemented. |

## 3. User Roles

| Role | Description | Access |
|---|---|---|
| Visitor (unauthenticated) | Has no account. | Landing/login/register pages only. |
| User (authenticated owner) | The job seeker. Owns exactly one data scope. | Full access to **own** Gmail connection, recruiters, resumes, templates, campaigns, queue, logs, suppression. |
| System / Scheduler | Vercel Cron or external scheduler invoking the queue processor; also the queue processor itself. | May claim due jobs and send via the campaign owner's Gmail token. No interactive UI access. |
| Administrator | *Not in MVP.* No admin role is implemented in v1; operators manage via hosting/database consoles. | — (future, requires ADR) |

There is **no cross-user access** in any role. Isolation is enforced server-side on every query (owner id filter), not by hiding UI elements.

## 4. User Journeys

1. **Onboard & connect:** Register → log in → connect Gmail (OAuth consent) → lands on dashboard showing connection status.
2. **Import recruiters:** Upload CSV → preview/validation report (valid, duplicate, invalid rows) → confirm import → recruiters list populated.
3. **Prepare assets:** Upload CV → create template with placeholders → (optionally) verify with a test recipient/preview rendering if implemented in milestone scope.
4. **Launch campaign:** Create campaign (template + CV + recipients + interval) → review summary (recipient count, schedule, suppression exclusions) → start → status moves draft→active; queue entries materialize with `scheduled_at` spacing.
5. **Monitor:** Dashboard/campaign detail shows sent/failed/bounced/replied counts and per-recipient statuses; replies appear when detected.
6. **Control:** Pause (sending halts at next claim boundary) → resume (remaining due jobs continue on schedule) or cancel (no further sends; already-sent remain recorded).
7. **Recover:** Token expires mid-campaign → affected jobs defer/fail with clear reason → user reconnects Gmail → resume continues remaining recipients.
8. **Stay safe:** Bounced address appears in suppression; future campaigns exclude it; user can inspect why.

## 5. Acceptance Criteria (MVP-Level)

Given/When/Then examples (full per-milestone criteria in PLANNING.md):

- **AC-1 (No duplicates):** Given a campaign with N recipients, when the processor runs/crashes/retries, then each recipient receives at most one email and N−(sent) remain queued — never N+1 sends.
- **AC-2 (Isolation):** Given users A and B, when B requests any of A's recruiters/templates/campaigns/resumes by id, then the API returns not-found/forbidden and no data leaks.
- **AC-3 (Token safety):** Given a connected Gmail account, when the database is inspected, then refresh tokens are ciphertext only; logs contain no tokens or passwords.
- **AC-4 (Interval):** Given interval = 15 min and campaign active, when sends occur, then successive sends are spaced ≈15 minutes apart (within scheduler granularity) until paused/cancelled/completed.
- **AC-5 (Pause/resume):** Pausing/deactivating stops new claims; resuming sends only remaining unsent recipients.
- **AC-6 (Suppression):** A suppressed address is never enqueued/sent in a new campaign and is reported in the creation summary.
- **AC-7 (Honest status):** A failed Gmail call never marks a recipient "sent"; unknown delivery/reply state is shown as unknown, not fabricated.

## 6. MVP vs. Future Features

**MVP:** FR-* marked ✅ above (auth, Gmail OAuth, CSV import, resumes, templates, campaigns, DB queue + interval scheduling, Gmail sending with attachment, sent/failed/bounced/replied-where-supported tracking, pause/resume/cancel, analytics counts, suppression).

**Future (not MVP):** AI drafting/personalization services; non-Gmail providers; team/agency multi-seat accounts; admin role/panel; dedicated worker service deployment (only if cron limits force it); richer reply analytics; CRM pipeline; email verification service integrations. Each future item needs requirements + ADR + milestone authorization.

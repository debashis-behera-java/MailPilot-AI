# System Design — MailPilot AI

This document describes *flows*. Structural decisions live in [ARCHITECTURE.md](ARCHITECTURE.md); data in [DATABASE_DESIGN.md](DATABASE_DESIGN.md); endpoints in [API_DOCUMENTATION.md](API_DOCUMENTATION.md). **Status:** the M1 foundation (health endpoint, envelopes, config/logging/error infrastructure) is implemented; every flow below (auth, OAuth, import, campaigns, sending, tracking) is **planned, not yet implemented** (M2–M10).

## 1. Authentication Flow

```mermaid
sequenceDiagram
    participant U as User (browser)
    participant API as Express API
    participant DB as PostgreSQL

    U->>API: POST /auth/register {email, password, name}
    API->>API: validate input
    API->>API: hash password (bcrypt/argon2)
    API->>DB: INSERT users (unique email)
    API-->>U: 201 { user }  (no password/token leakage)

    U->>API: POST /auth/login {email, password}
    API->>DB: SELECT user by email
    API->>API: verify password hash
    API-->>U: 200 { accessToken (JWT), user }

    U->>API: GET /protected  Authorization: Bearer <JWT>
    API->>API: verify JWT → userId
    API->>DB: query scoped by userId
    API-->>U: data / structured error
```

Rules: generic error for unknown-email vs wrong-password (no enumeration); rate-limit auth endpoints; JWT expiry + refresh strategy per SECURITY.md (access token short-lived; refresh approach finalized in M2 — see open questions in STATUS.md); logout clears client token (and server-side denylist/revocation only if adopted in M2 design).

## 2. Gmail OAuth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend
    participant G as Google OAuth / Gmail API
    participant DB as PostgreSQL

    U->>FE: "Connect Gmail"
    FE->>API: GET /gmail/auth-url (JWT required)
    API-->>FE: { authUrl (state, scopes, offline access) }
    FE->>U: redirect to Google consent
    U->>G: grants consent
    G->>API: GET /gmail/callback?code&state  (state validated)
    API->>G: exchange code → access + refresh tokens
    API->>API: encrypt tokens (envelope/key per SECURITY.md)
    API->>DB: UPSERT oauth_accounts (provider=google, user_id)
    API-->>U: redirect to app "connected" state
```

Rules: CSRF `state` nonce bound to the user session; least-privilege scopes (send + minimal read for reply/bounce detection — final scope list decided in M3 and recorded in DECISIONS.md); tokens encrypted at rest, never returned to the frontend; disconnect revokes/deletes tokens.

## 3. Recruiter Import Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Backend
    participant DB as PostgreSQL

    U->>API: POST /recruiters/import (multipart CSV)
    API->>API: enforce size/type/row limits
    API->>API: parse CSV, map headers → fields
    API->>API: validate each row (email format, required fields)
    API->>DB: check existing emails per user + in-file dupes
    API->>DB: INSERT valid, non-duplicate rows (transaction)
    API-->>U: report {imported, duplicates[], errors[{row, reason}]}
```

Rules: normalization (trim, lowercase email) before dedupe; per-row error reporting (never silent drops); suppressed addresses imported but flagged/blocked from campaigns (or reported — exact behavior fixed in M4 tests); whole import must not partially succeed silently — either a clear report of what landed, or rollback on systemic failure.

## 4. Resume Upload Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Backend
    participant S as File storage (outside git)

    U->>API: POST /resumes (multipart file + name)
    API->>API: validate type/size, ownership
    API->>S: store under user-scoped key (random id, no original-name path)
    API->>API: INSERT resumes row (storage key, mime, size, owner)
    API-->>U: 201 { resume metadata }
```

Rules: content-type/extension/magic-byte checks per SECURITY.md; downloads only via owner-authorized API (signed URL or proxied stream); deleting a resume referenced by a draft campaign requires resolving the reference (block or cascade-to-draft-invalid — behavior fixed in M5).

## 5. Campaign Creation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Backend
    participant DB as PostgreSQL

    U->>API: POST /campaigns {name, templateId, resumeId, recruiterIds[], intervalMinutes, startAt?}
    API->>API: validate ownership of template/resume/recruiters
    API->>DB: LEFT JOIN suppression_list → exclusions[]
    API->>DB: BEGIN TX: INSERT campaign (draft)
    API->>DB: INSERT campaign_recipients (one per eligible recruiter)
    API->>DB: INSERT email_queue rows: scheduled_at = start + i*interval, dedupe_key unique
    API-->>U: 201 { campaign, counts {eligible, suppressed, invalid} }
```

Rules: creation is transactional (no half-materialized campaigns); `dedupe_key = campaignId:recipientId` (unique) makes replays safe; interval validated against supported values (e.g. 5/10/15/30 — the API accepts a positive integer minutes value; UI offers presets); suppressed/unowned/invalid recipients are reported, never silently included.

## 6. Email Scheduling Flow

- Activation (`POST /campaigns/:id/start`) sets campaign `active` and (re)materializes/validates queue rows with `scheduled_at` from start time + interval spacing. If start time is in the future, rows remain future-scheduled until due.
- The scheduler (Vercel Cron or external) invokes the processor on a fixed cadence. Cadence vs interval: the processor only sends rows with `scheduled_at <= now`, so sends are **at-or-after** their scheduled time within one tick of granularity. UI/docs must say "approximately every N minutes," not exact-to-the-second.
- Paused/cancelled campaigns: processor skips their rows (claim query joins campaign status). Cancelled is terminal; paused is resumable (§9).

## 7. Email Sending Flow

```mermaid
sequenceDiagram
    participant CRON as Scheduler tick
    participant P as Queue processor
    participant DB as PostgreSQL
    participant G as Gmail API
    participant LOG as email_logs

    CRON->>P: processDueJobs()
    P->>DB: claim due rows (lock/lease, campaign active)
    loop each claimed row
        P->>DB: load recipient/template/resume/campaign
        P->>DB: decrypt Gmail tokens; check suppression again
        P->>P: personalize placeholders; attach resume
        P->>G: users.messages.send (raw RFC822)
        alt success
            G-->>P: message id / thread id
            P->>DB: queue=sent, recipient=sent, INSERT log
        else failure
            P->>DB: attempts++, next_attempt_at=backoff (or failed), INSERT log
        end
    end
    P->>DB: release leases; complete finished campaigns
```

Rules: check campaign still active before each send (a pause mid-batch takes effect at the next row); re-check suppression right before sending; never mark sent without a Gmail message id; the send call is the non-transactional step — idempotency (§8) covers crash-between-send-and-record.

## 8. Failure & Retry Flow

```mermaid
flowchart TD
    A[Gmail send attempt] --> B{Result}
    B -->|success| C[queue=sent<br/>recipient=sent<br/>log: sent + messageId]
    B -->|temporary<br/>network / 5xx| D[attempts++<br/>next_attempt_at = now + backoff<br/>log: retryable failure]
    D --> E{attempts >= max?}
    E -->|yes| F[queue=failed<br/>recipient=failed<br/>log: exhausted]
    E -->|no| G[remains pending<br/>reclaimed when due]
    B -->|quota 429 / quota 403| H[defer: next_attempt_at += longer backoff<br/>DO NOT burn attempts aggressively<br/>log: quota]
    B -->|auth expired/revoked| I[defer campaign sends<br/>recipient stays queued<br/>log: gmail_disconnected<br/>user prompted to reconnect]
    B -->|invalid recipient / bounce signal| J[recipient=bounced/failed<br/>INSERT suppression_list<br/>log: suppressed]
    B -->|crash after Gmail accepted<br/>before DB commit| K[lease expires → reclaim<br/>dedupe_key + thread/message check<br/>prevents duplicate where Gmail allows lookup]
```

- **Backoff:** exponential with jitter, capped (exact numbers fixed in M8 and tested).
- **Max attempts:** bounded (fixed in M8, e.g. 3–5) — a job never retries forever.
- **Crash safety:** lease expiry returns claimed-but-unfinished rows to pending; the unique `dedupe_key` plus (message-id/thread-id) recording minimizes double-send risk. Honest limitation: if Gmail accepted a message and the process died before any record, a retry *could* duplicate — mitigated by writing the intent/claim durably before sending and by checking Gmail thread state where feasible; this residual risk is documented, not hidden (see STATUS open questions).
- **Manual recovery:** failed rows are visible in campaign detail; "retry failed" (if implemented in M8 scope decision) resets attempts explicitly — never automatic infinite retry.

## 9. Reply Detection Approach

Best-effort, polling-based (no push/webhook assumed for Gmail in MVP):

1. On send success, store Gmail `messageId` and `threadId` on the recipient/log.
2. A periodic tracking pass (same processor or a separate scheduled invocation, subject to cron limits) lists messages in the thread / searches `in:inbox` for replies referencing the thread, using the owner's token.
3. A detected reply marks the recipient `replied` (with timestamp + reply message id in logs). Bounce/delivery-failure notices detected similarly mark `bounced` and feed suppression.
4. **Limitations (stated honestly):** detection is only as good as Gmail thread/search data; a reply from a different address/thread, aggressive spam-folder placement, or revoked tokens can prevent detection. Unknown stays "unknown" — the UI never fabricates delivery/reply state. See EMAIL_DELIVERABILITY.md.

## 10. Campaign Pause / Resume Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Backend
    participant P as Queue processor
    participant DB as PostgreSQL

    U->>API: POST /campaigns/:id/pause
    API->>DB: UPDATE campaigns SET status=paused
    API-->>U: 200 campaign
    Note over P,DB: next claim tick skips paused campaigns;<br/>in-flight claimed row finishes or lease-expires back to pending

    U->>API: POST /campaigns/:id/resume
    API->>DB: UPDATE campaigns SET status=active
    API->>DB: (re)space remaining pending rows from now by interval<br/>or keep original scheduled_at if still future — rule fixed in M8
    API-->>U: 200 campaign
```

Rules: pause is effective at the next claim boundary (an already-claimed in-flight send may complete — documented, tested); resume sends only remaining unsent recipients; cancel is terminal (status `cancelled`, pending rows marked cancelled, already-sent history preserved); all transitions are owner-authorized and logged.

## 11. Cross-Cutting Flows

- **Template rendering:** replace placeholders from recruiter fields; missing values → fail that row with a clear log reason (never send raw `{{…}}`).
- **Suppression check:** at campaign creation *and* immediately before send (defense in depth).
- **Analytics:** computed from `campaign_recipients` statuses + `email_logs`; counts only — no invented metrics (no fabricated open/click rates, which Gmail API does not provide for these sends).

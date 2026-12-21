# Security — MailPilot AI

Security is a design requirement, not a later patch. This document states the controls the implementation must realize; milestone M11 is a dedicated hardening pass, but controls are built in from M2 onward.

## 1. Authentication (JWT) & Passwords

- **Passwords:** hashed with bcrypt or argon2 (cost/work factor per current guidance at M2 implementation; record choice in DECISIONS.md). Plaintext passwords are never stored, logged, or returned. Hashes are never selected into API responses (`password_hash` excluded by default in serialization).
- **JWT:** short-lived access tokens signed with a strong secret from env (`JWT_SECRET`, rotated per ops procedure). Claims: `sub` (user id), `iat`, `exp` only — no PII/secrets in the payload. Verification on every protected route; expired/invalid → `401 UNAUTHORIZED`.
- **Token storage (browser):** decided in M2.2 (ADR-014/OD-2) — the access JWT is short-lived and presented as a Bearer header; the refresh token is **opaque** and delivered **only** in an `HttpOnly` cookie (`Secure` in production, `SameSite=Lax`, scoped path), never in JS-accessible storage, response bodies, URLs, or logs. Refresh/logout endpoints additionally enforce same-origin `Origin` checking (cookie presence alone is never sufficient) on top of the CORS allowlist.
- **Login protections:** generic `INVALID_CREDENTIALS` (no account enumeration), per-IP + per-account rate limiting, no timing-distinguishable responses where feasible.
- **Logout/expiry:** logout revokes the presented refresh session server-side (`auth_sessions.revoked_at`); short access-token lifetime bounds the window for issued access tokens. **Refresh tokens:** rotated on every use, stored **hash-only** (`auth_sessions.refresh_token_hash`), revocable per session, and reuse of a revoked token revokes all of the user's sessions (ADR-014). Never store a usable refresh token in plaintext.

## 2. OAuth Token Protection (Gmail)

- **Never store Gmail refresh tokens in plaintext.** `access_token_encrypted`/`refresh_token_encrypted` hold ciphertext only.
- **Encryption:** authenticated encryption (e.g. AES-256-GCM) with a server-held key from env (`TOKEN_ENCRYPTION_KEY`), per-record random IV/nonce, key versioning to allow rotation (decrypt-with-old, encrypt-with-new). Keys never enter git or logs.
- **Access scope:** decrypted tokens are used only inside the Gmail service/queue processor, for the owning user's sends/tracking. Tokens are never sent to the frontend, included in URLs, or written to logs/errors.
- **Lifecycle:** refresh access tokens on expiry; on revocation/invalid grant → mark connection unusable, defer sends with `auth_error`, prompt reconnect. Disconnect deletes token rows (and requests Google revocation where feasible).
- **OAuth CSRF:** unguessable `state` nonce bound to the initiating user, validated on callback; redirect URIs registered exactly per environment in Google Cloud Console.

## 3. Authorization & Multi-User Isolation

- Every protected query is scoped by the JWT-derived `user_id` — client-supplied owner ids are ignored/rejected.
- Cross-user resource access returns `404 NOT_FOUND` (does not confirm existence). Service layer double-checks ownership on writes (template/resume/recruiter ownership at campaign creation).
- The scheduler endpoint (`/internal/process-due-jobs`) requires a secret header compared in constant time; it is not reachable with user credentials and grants no data-reading API beyond processing.
- No admin role in MVP; hosting/DB consoles are the operator boundary.

## 4. Input Validation

- Validate every body, query, param, and file at the API boundary (types, lengths, formats, enums) before any DB/Gmail call. Reject unknown/oversized payloads.
- Email validation: pragmatic RFC-aware check + normalization (trim/lowercase); deliverability is observed via bounces, not guessed.
- Prisma parameterized queries only — no string-built SQL. Where raw SQL is required (queue claim), values are bound parameters, identifiers are hardcoded.
- CSV import: header mapping validated, cell lengths capped, formula-injection-safe storage (values stored/displayed as text, never executed).
- Template rendering: placeholders replaced from validated recruiter fields; unresolved placeholders fail the row (logged), never send raw markup; template body is treated as text (no script execution in any rendering context).

## 5. File Uploads (Resumes, CSV)

- **Allowlist by context:** resumes — PDF in MVP (additional formats only via documented decision); CSV import — `text/csv` only, parsed as data.
- **Size/row limits:** enforced server-side (exact limits set in M4/M5, configurable via env; defaults documented in `.env.example` when setup lands).
- **Content checks:** extension + MIME + magic-byte sniffing where feasible; reject mismatches. Uploads are never executed, never served inline with a trusted content-type from user input, and never stored under user-controlled paths (server-generated storage keys).
- **Storage:** outside git (object storage/volume), owner-only authorized access (signed URL or proxied download), `Content-Disposition: attachment` for downloads.
- **Antivirus:** scanning is out of MVP scope; risk accepted/documented (private, owner-only files) and revisited if sharing features appear — recorded in STATUS open questions.

## 6. Environment Variables & Secret Management

- All secrets via environment variables: `DATABASE_URL`, `JWT_SECRET`, `TOKEN_ENCRYPTION_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CRON_SECRET`, storage config. App fails fast at startup if required vars are missing (validated config module).
- `.env` files are git-ignored; `.env.example` contains **placeholders only**. Rotation procedure: rotate secret → update platform env → rolling redeploy → (for encryption key) re-encrypt tokens or dual-key decrypt window.
- **Never commit:** credentials, `.env`, tokens, real resumes/CSVs with personal data (enforced by `.gitignore` + pre-commit review; CI secret-scanning is an M11/M12 hardening item).
- Production secrets live only in the hosting/database providers' secret stores — never in code, issues, PRs, logs, or chat.

## 7. CORS, Headers & Rate Limiting

- **CORS:** explicit allowlist of app origins (per environment); no wildcard with credentials. Tighten further in M11 once domains are final.
- **Security headers:** `nosniff`, frame denial/`frame-ancestors`, referer policy, and a Content-Security-Policy appropriate to the SPA (finalized M1/M11).
- **Rate limiting:** auth endpoints (strict), import/upload endpoints (strict), general API (moderate), processor endpoint (secret-gated; still bounded). Gmail-quota signals additionally defer sends (EMAIL_DELIVERABILITY.md) — application limits never replace provider limits.

## 8. Data Privacy

- Collect minimal PII: account email/name, recruiter rows the user supplies, resumes, templates, campaign logs. No tracking pixels, no third-party analytics in MVP without a documented decision.
- Recruiter data is the user's responsibility (lawful basis for outreach); the app enforces suppression/opt-out handling technically.
- **Deletion:** account deletion cascades user-owned DB rows; storage objects deleted by service; logs deletion follows the same cascade (there is no retained shadow copy in MVP).
- Backups (provider-level) are an ops setting: retention/encryption verified at deployment (DEPLOYMENT.md) — personal data in backups follows the provider retention window; this is documented, not hidden.

## 9. Logging Without Sensitive Data

- Structured logs with correlation ids (request id, campaign id, queue row id), outcome, error **category**.
- **Redact/never log:** passwords, password hashes, JWTs, Google client secrets, access/refresh tokens (plain or encrypted), `Authorization` headers, full request bodies for auth/upload endpoints, resume contents, and unnecessary recruiter PII (emails only where operationally needed, e.g. suppression debugging — minimized by default).
- Error responses to clients: stable codes + safe messages (API_DOCUMENTATION.md §11); stack traces go to server logs only (sanitized), never to clients.

## 10. Dependencies & Supply Chain

- Minimal dependencies (AGENTS.md rule 13); new deps justified via DECISIONS.md. Audit (`npm audit`) runs in CI from M1; critical vulnerabilities block release (M11/M12 checklist).

## 11. Security Testing

See TESTING_STRATEGY.md (authz isolation tests, token-encryption tests, upload validation tests, rate-limit tests, redaction checks). M11 is the dedicated hardening milestone; security tests are added with each feature milestone, not deferred entirely to M11.

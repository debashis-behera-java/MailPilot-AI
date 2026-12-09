# Email Deliverability & Responsible Sending — MailPilot AI

> **MailPilot AI cannot and does not guarantee inbox placement, delivery rates, or replies.** Placement depends on the sender's reputation, recipient providers, content, and engagement — most of which no sending application controls. Any UI copy, docs, or marketing implying guaranteed inbox placement is a defect.

## 1. Gmail API Integration

- Mail is sent **from the connected user's own Gmail account** via the Gmail API (`users.messages.send`) using OAuth 2.0 tokens — no shared sending pool, no spoofed `From`, no SMTP password storage.
- Each campaign email is an individual, personalized message (template placeholders resolved per recipient) with the selected CV attached — not a bulk blind-copy blast from a pooled identity.
- The `From` identity, DKIM signing, and account reputation are Google's/Gmail's domain for Gmail-sent mail; the app's job is correct message construction (valid headers, encoded subjects/bodies, sane attachment size) and respectful volume.

## 2. Sending Quotas & Rate Limiting

- **Gmail API quotas** (requests per minute/day) and **Gmail account sending limits** (messages per day, varying by account type) are hard constraints. Exact current numbers **must be verified against Google's official documentation at implementation/deployment time** — this document deliberately does not hardcode unverified figures.
- Behavior on quota signals (`429`, quota `403`): the processor **defers** the job with extended backoff and logs `quota_deferred`. It never retries aggressively, switches accounts, or otherwise attempts to evade limits.
- **Campaign interval** (5/10/15/30 minutes etc.) is the user's pacing control and the primary reputation-friendly throttle; the scheduler tick granularity may add small jitter (documented in SYSTEM_DESIGN).
- Per-minute Gmail API usage by the processor is bounded by claim batch size (M8 config) so overlapping ticks cannot burst past quota.

## 3. SPF, DKIM & DMARC

- For mail sent through Gmail's API from a Gmail account, authentication (SPF/DKIM alignment) is handled by Google's infrastructure. The app must not add headers that break alignment.
- If a future milestone sends from a custom domain (not MVP), SPF/DKIM/DMARC setup for that domain becomes a prerequisite documented in an ADR — users must not be told their domain is authenticated when it is not.
- Practical implication for MVP users: sending from an established personal Gmail account with normal volume and real engagement is the reputation baseline; brand-new/low-history accounts face stricter provider scrutiny regardless of tooling.

## 4. Bounce Management

- Hard bounces / invalid-recipient signals (from Gmail delivery-failure notices or send rejections) mark the recipient `bounced`, are logged, and **add the address to the user's suppression list** automatically.
- Soft/transient failures (mailbox full, temporary provider errors) are retried with backoff up to the attempt cap, then marked `failed` — they are **not** suppressed on first transient failure (exact classification rules fixed in M9/M10 tests against Gmail response shapes; unverified categories stay "unknown," never guessed as bounces).
- Bounced addresses are excluded from all future campaigns until a user explicitly removes them from suppression.

## 5. Complaint Handling

- Spam complaints harm sender reputation at the provider level; Gmail signals available to the API are limited. Where a complaint/opt-out signal *is* detectable (reply text patterns are unreliable — do not over-claim), the app treats it as suppression-worthy.
- MVP stance: complaints are primarily prevented (consented lists, personalization, sane volume, honest subjects), and any detected complaint/opt-out reply suppresses the address immediately. No complaint-evasion features exist or will be built.

## 6. Recipient Suppression

- `suppression_list` is per-user: `(user_id, email)` unique, with `reason` (`bounce, complaint, opt_out, invalid, manual`) and `source`.
- Checked at campaign creation (exclusions reported) **and** again immediately before each send (an address suppressed after creation — e.g. bounced in another campaign — is skipped and logged `suppressed_skip`).
- Users can view, manually add (opt-outs received by any channel), and explicitly remove entries. Automatic entries are removable only by deliberate user action.

## 7. Unsubscribe / Opt-Out Functionality

- Job-outreach emails are personal 1:1-style messages; MVP provides suppression handling rather than a marketing-style bulk unsubscribe page. The product requirement (M10 decision point): templates guidance should include a plain opt-out line (e.g. "If you'd prefer not to hear from me, just reply and I'll remove you"), and any reply expressing opt-out is suppressed on detection/manual action.
- If a future use case resembles bulk marketing, a List-Unsubscribe header + management page becomes mandatory — that scope change requires an ADR and requirements update. MVP must not be operated as untargeted bulk marketing.

## 8. Rate Limiting (Application Side)

- Campaign interval pacing + processor claim batch caps + Gmail quota deferral (§2) compose the sending rate policy. Application API rate limits (SECURITY.md) protect the platform; they are separate from — and never a substitute for — provider quotas.

## 9. Duplicate Prevention

- `dedupe_key` unique per campaign-recipient + atomic claim/lease + send-once state machine (SYSTEM_DESIGN §7–8).
- Cross-campaign duplicates: a recruiter already contacted in a prior campaign is **visible** to the user (campaign history per recruiter — UI requirement) so *they* decide; suppression handles the hard-block cases. The app does not silently chase people across campaigns.

## 10. Sending Reputation

- Reputation drivers the app *can* influence: valid consented lists (import validation), deduplication, suppression discipline, modest pacing, accurate subjects, real personalization, no purchased/scraped lists.
- Drivers it *cannot* control: account history, domain/provider filters, recipient engagement, provider policy changes. Analytics UI must therefore report factual outcomes (sent/failed/bounced/replied-where-detected) without promising placement or interpreting absence of a detected reply as a problem with the recipient.

## 11. Responsible Outreach Practices (Product Rules)

1. Only email people the user has a legitimate reason to contact, with accurate information.
2. Personalize honestly; never fabricate a prior relationship or application.
3. Honor every opt-out immediately via suppression; never re-add suppressed addresses automatically.
4. Keep volume within Gmail limits and the campaign interval; never burst.
5. Maintain list hygiene: remove invalid/bounced addresses (suppression does this automatically).
6. Attach the intended CV; avoid oversized/irrelevant attachments.
7. Never use the platform to evade spam protections, rotate identities, or guarantee placement.

## 12. Reply Detection Honesty

Reply/bounce detection is best-effort polling over Gmail thread data (SYSTEM_DESIGN §9). Undetected replies, provider-filtered messages, and replies from alternate addresses will be missed. Status `replied` means "a reply was detected in the tracked thread" — absence means "none detected," **not** "the recipient never replied" and never a delivery guarantee.

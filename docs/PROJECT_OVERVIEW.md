# Project Overview — MailPilot AI

## 1. Product Vision

MailPilot AI helps individual professionals run **structured, scheduled, trackable recruiter outreach** from their own Gmail account — without manually sending the same email hundreds of times, and without violating Gmail's sending policies.

The vision: *a trustworthy outreach copilot that handles the repetitive logistics (import, personalize, schedule, attach CV, track) so the user can focus on the content and conversations of their job search.*

"AI" in the name reflects the product's intent to assist with outreach workflows; **the MVP does not depend on paid AI services**. Any future AI-assisted features (e.g. template suggestions) are optional enhancements, not core dependencies.

## 2. Problem Being Solved

Job seekers sending cold outreach to recruiters face:

- **Manual repetition:** each email is composed, customized, and sent by hand; results are not tracked.
- **No scheduling discipline:** sending in bursts looks spammy, risks Gmail limits, and is hard to sustain.
- **No campaign visibility:** which recruiters were contacted, when, with which CV/template, and who replied is scattered across sent mail and memory.
- **Duplicate/unsafe sending risk:** without suppression and duplicate checks, the same person can be emailed repeatedly, and bounced addresses can be retried endlessly — harming sender reputation.

MailPilot AI solves this by providing: CSV recruiter import with deduplication, reusable templates, CV management, interval-based campaign scheduling, a reliable database-backed sending queue, and per-user campaign analytics — all scoped to the user's own account and Gmail connection.

## 3. Target Users

- **Primary:** individual job seekers (software engineers, designers, product roles, etc.) conducting direct recruiter outreach.
- **Secondary (future):** career coaches / small teams managing outreach on behalf of multiple candidates — *not* in MVP scope (see Non-Goals).

Users are assumed to have a personal Gmail account and lawfully obtained recruiter contact information.

## 4. Core Functionality

For an authenticated user:

1. **Account:** register, log in securely, manage profile/session.
2. **Gmail connection:** connect via Google OAuth 2.0; tokens stored encrypted (never plaintext); disconnect/revoke supported.
3. **Recruiters:** upload CSV of recruiter emails/info; validate, deduplicate; list/search/edit/delete; suppression-aware.
4. **Resumes:** upload, store, select, and manage CV files per campaign.
5. **Templates:** create, edit, delete, and reuse personalized email templates (with placeholders such as name/company/role).
6. **Campaigns:** create a campaign from a template + resume + recipient set + sending interval (e.g. 5/10/15/30 minutes); save as draft; start/pause/resume/cancel.
7. **Sending:** a database-backed queue schedules and sends personalized emails via the Gmail API with the selected CV attached, respecting Gmail quotas.
8. **Monitoring:** view per-recipient status (queued, sending, sent, failed, bounced, replied where Gmail data supports detection) and campaign-level analytics (counts of sent/failed/bounced/replied).
9. **Safety:** suppression list for bounces/opt-outs/complaints; duplicate prevention; idempotent sending; retries with limits.

## 5. MVP Scope

The MVP is a **reliable, single-user-account, multi-tenant-isolated** web app delivering exactly the core loop above:

➡️ import recruiters → pick template + CV → create campaign with interval → scheduled Gmail sending → track outcomes → pause/resume/cancel.

MVP quality bar: correct scheduling behavior, no duplicate sends on retry, no cross-user data leakage, no plaintext tokens, honest status reporting (no invented delivery claims).

Details: [REQUIREMENTS.md](REQUIREMENTS.md) · milestones M1–M12 in [PLANNING.md](PLANNING.md).

## 6. Future Possibilities (Post-MVP, Not Committed)

- AI-assisted template drafting/personalization (only with a justified, documented service choice).
- Additional mail providers beyond Gmail.
- Multi-user team/agency accounts with delegated sending.
- Richer analytics and reply-thread summaries.
- A dedicated, independently deployable worker service if serverless cron proves insufficient (design already keeps this possible).
- CRM-style recruiter pipeline stages.

These are possibilities, **not promises**. Each requires its own requirements + ADR evaluation.

## 7. Explicit Non-Goals

MailPilot AI will **not**:

- Guarantee inbox placement, delivery rates, replies, interviews, or any outcome.
- Bypass Gmail sending limits, spam protections, or Google/Microsoft policies (no quota evasion, no rotation of accounts to evade limits, no spoofing).
- Send mail from anyone other than the connected user's own Gmail account.
- Purchase, scrape, or broker recruiter email lists. Users supply their own contacts.
- Provide bulk-marketing/cold-email-at-scale infrastructure for unrelated marketing campaigns beyond the described recruiter-outreach use case.
- Require Redis, paid AI services, or other infrastructure as mandatory dependencies (any addition must be justified via ADR).
- Assume persistent background workers on Vercel Functions; scheduling uses the database-backed queue design.
- Store Gmail refresh tokens in plaintext, or log secrets/personal data.
- Implement future milestones opportunistically — scope changes go through `PLANNING.md` + authorization.

## 8. Guiding Principles

1. **Reliability first:** idempotent, retryable, observable sending.
2. **Security & privacy by design:** encryption at rest for tokens, strict per-user isolation, minimal data collection.
3. **Responsible delivery:** honor quotas, bounces, opt-outs, and suppression.
4. **Maintainability:** documented architecture, ADRs, tests, conventional structure.
5. **Honesty:** documentation and UI never claim unimplemented or unverifiable capabilities.
